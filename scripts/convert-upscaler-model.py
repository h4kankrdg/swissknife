"""Make the Photo Upscaler's model files from Real-ESRGAN's official weights.

The weights come from the authors' v0.2.5.0 release (BSD-3-Clause):
  https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesr-general-x4v3.pth
    SHA-256 8dc7edb9ac80ccdc30c3a5dca6616509367f05fbc184ad95b731f05bece96292
  https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesr-general-wdn-x4v3.pth
    SHA-256 1641f8c4464b9f097c9fdda5589273713f67cf59f3d909e0bd688f0cee269dca

Like the authors' inference_realesrgan.py with its default --denoise_strength
0.5, every weight is the average of the two models. PyTorch is not needed:
the weights are read with a loader that only accepts tensors, and the network
(SRVGGNetCompact from realesrgan/archs/srvgg_arch.py) is written out directly.

  pip install numpy==2.5.5 onnx==1.23.2
  python scripts/convert-upscaler-model.py realesr-general-x4v3.pth realesr-general-wdn-x4v3.pth
"""
import collections
import hashlib
import pickle
import sys
import zipfile

import numpy as np
import onnx
from onnx import TensorProto, helper, numpy_helper

STRENGTH = 0.5  # 1 is the main model alone, 0 the weak-denoise model alone
NUM_CONV, SCALE = 32, 4
OUT = 'workers/models/realesr-general-x4v3-dn0.5'
DOC = ('Real-ESRGAN realesr-general-x4v3, Copyright (c) 2021, Xintao Wang, BSD-3-Clause. '
       'Converted from the official v0.2.5.0 weights, denoise strength 0.5.')
SOURCES = {
    'realesr-general-x4v3.pth': '8dc7edb9ac80ccdc30c3a5dca6616509367f05fbc184ad95b731f05bece96292',
    'realesr-general-wdn-x4v3.pth': '1641f8c4464b9f097c9fdda5589273713f67cf59f3d909e0bd688f0cee269dca',
}
STORAGES = {'FloatStorage': np.float32, 'HalfStorage': np.float16}


def load(path):
    with open(path, 'rb') as f:
        digest = hashlib.sha256(f.read()).hexdigest()
    if digest not in SOURCES.values():
        sys.exit(f'{path} is not one of the expected files (SHA-256 {digest})')
    z = zipfile.ZipFile(path)
    prefix = z.namelist()[0].split('/')[0]

    def rebuild(storage, offset, size, stride, *_):
        data, dtype = storage
        flat = np.frombuffer(data, dtype=dtype)
        return np.lib.stride_tricks.as_strided(
            flat[offset:], shape=tuple(size), strides=tuple(s * flat.itemsize for s in stride)).copy()

    class TensorsOnly(pickle.Unpickler):
        def find_class(self, module, name):
            if (module, name) == ('collections', 'OrderedDict'):
                return collections.OrderedDict
            if (module, name) == ('torch._utils', '_rebuild_tensor_v2'):
                return rebuild
            if module == 'torch' and name in STORAGES:
                return name
            raise pickle.UnpicklingError(f'refused {module}.{name}')

        def persistent_load(self, pid):
            _, kind, key, _location, _numel = pid
            return z.read(f'{prefix}/data/{key}'), STORAGES[kind]

    with z.open(f'{prefix}/data.pkl') as f:
        return TensorsOnly(f).load()['params']


main, weak = load(sys.argv[1]), load(sys.argv[2])
assert list(main) == list(weak)
weights = {k: (STRENGTH * main[k].astype(np.float64) + (1 - STRENGTH) * weak[k].astype(np.float64))
           .astype(np.float32) for k in main}


def build(dtype):
    nodes, inits = [], []

    def add(name, array):
        inits.append(numpy_helper.from_array(array.astype(dtype), name))

    x = 'input'
    if dtype == np.float16:
        nodes.append(helper.make_node('Cast', ['input'], ['input16'], to=TensorProto.FLOAT16))
        x = 'input16'
    source = x
    for i in range(0, 2 * NUM_CONV + 3, 2):
        add(f'body.{i}.weight', weights[f'body.{i}.weight'])
        add(f'body.{i}.bias', weights[f'body.{i}.bias'])
        nodes.append(helper.make_node('Conv', [x, f'body.{i}.weight', f'body.{i}.bias'], [f'conv{i}'],
                                      kernel_shape=[3, 3], pads=[1, 1, 1, 1]))
        x = f'conv{i}'
        if i == 2 * NUM_CONV + 2:
            break
        add(f'body.{i + 1}.weight', weights[f'body.{i + 1}.weight'].reshape(-1, 1, 1))
        nodes.append(helper.make_node('PRelu', [x, f'body.{i + 1}.weight'], [f'act{i + 1}']))
        x = f'act{i + 1}'
    assert len(inits) == len(weights)
    # PyTorch's PixelShuffle is DepthToSpace in CRD order.
    nodes.append(helper.make_node('DepthToSpace', [x], ['shuffled'], blocksize=SCALE, mode='CRD'))
    inits.append(numpy_helper.from_array(np.array([], dtype=np.float32), 'roi'))
    inits.append(numpy_helper.from_array(np.array([1, 1, SCALE, SCALE], dtype=np.float32), 'scales'))
    # F.interpolate(mode='nearest') of the input, added to the result.
    nodes.append(helper.make_node('Resize', [source, 'roi', 'scales'], ['base'], mode='nearest',
                                  coordinate_transformation_mode='asymmetric', nearest_mode='floor'))
    if dtype == np.float16:
        nodes.append(helper.make_node('Add', ['shuffled', 'base'], ['output16']))
        nodes.append(helper.make_node('Cast', ['output16'], ['output'], to=TensorProto.FLOAT))
    else:
        nodes.append(helper.make_node('Add', ['shuffled', 'base'], ['output']))
    graph = helper.make_graph(
        nodes, 'realesr-general-x4v3',
        [helper.make_tensor_value_info('input', TensorProto.FLOAT, [1, 3, 'height', 'width'])],
        [helper.make_tensor_value_info('output', TensorProto.FLOAT, [1, 3, 'height4', 'width4'])],
        inits)
    model = helper.make_model(graph, opset_imports=[helper.make_opsetid('', 17)],
                              producer_name='swissknife', doc_string=DOC)
    model.ir_version = 8
    onnx.checker.check_model(model)
    return model


for suffix, dtype in [('', np.float32), ('_fp16', np.float16)]:
    path = f'{OUT}{suffix}.onnx'
    data = build(dtype).SerializeToString()
    with open(path, 'wb') as f:
        f.write(data)
    print(path, len(data), 'bytes, SHA-256', hashlib.sha256(data).hexdigest())
