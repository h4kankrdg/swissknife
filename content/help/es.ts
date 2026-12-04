import type { HelpText } from '@/lib/tool-help'

/** Spanish. See en.ts. */
const help: Record<string, HelpText> = {
  'json-formatter': {
    title: 'Formatear y validar JSON online gratis',
    steps: [
      'Pega tu JSON en el cuadro.',
      'Elige Dar formato al JSON para leerlo mejor o Compactar JSON para que ocupe lo menos posible.',
      'Copia el resultado. Si el JSON tiene un error, el mensaje te ayuda a encontrarlo.',
    ],
    faq: [
      ['¿Es seguro pegar un JSON privado?', 'Tu JSON se revisa y se formatea en tu navegador. Nunca se envía a un servidor.'],
      ['¿Por qué ha cambiado un número largo?', 'Los navegadores no pueden guardar con exactitud todos los números muy grandes o muy precisos. La herramienta te avisa y muestra el número antes y después. Para que no cambie, ponlo entre comillas y se guardará como texto.'],
      ['¿Qué pasa si una clave aparece dos veces?', 'Solo se conserva el último valor dentro del mismo objeto. La herramienta muestra las claves repetidas para que compruebes si has perdido algo.'],
    ],
  },
  'uuid-generator': {
    title: 'Generador de UUID online: hasta 100 a la vez',
    steps: ['Indica cuántos UUID necesitas, de 1 a 100.', 'Pulsa Generar UUID.', 'Copia la lista completa. Cada UUID está en su propia línea.'],
    faq: [
      ['¿Qué versión de UUID crea?', 'La versión 4, que se crea con datos aleatorios. No contiene la hora ni información sobre tu dispositivo.'],
      ['¿Puede haber dos UUID iguales?', 'En teoría sí, pero la versión 4 tiene 122 bits aleatorios, así que es extremadamente improbable.'],
      ['¿Puedo usar un UUID como contraseña?', 'Es mejor no hacerlo. Los UUID sirven para identificar cosas y suelen aparecer en direcciones y registros. Para las contraseñas, usa el Generador de contraseñas.'],
    ],
  },
  'sha256-hash': {
    title: 'Generador de hash SHA-256 online para texto',
    steps: ['Escribe o pega tu texto.', 'Pulsa Generar SHA-256.', 'Copia el hash, que siempre tiene 64 caracteres.'],
    faq: [
      ['¿Se puede volver a convertir un hash SHA-256 en texto?', 'No hay forma de revertirlo. Pero los textos cortos o comunes se pueden adivinar probando muchas opciones y comparando sus hashes, así que un hash no sirve para ocultarlos.'],
      ['¿Por qué mi hash no es el que esperaba?', 'Cada carácter cuenta, incluidos los espacios y los saltos de línea. Un solo cambio produce un hash totalmente distinto. Esta herramienta lee el texto como UTF-8.'],
      ['¿Sirve para guardar contraseñas o comprobar archivos?', 'No. Las contraseñas necesitan un método más lento diseñado para ellas, como Argon2 o bcrypt. Tampoco calcula el hash de archivos, solo de textos.'],
    ],
  },
  'text-case-converter': {
    title: 'Convertir mayúsculas y minúsculas, camelCase y más',
    steps: ['Escribe o pega tu texto.', 'Elige un formato, como mayúsculas, tipo oración o snake_case.', 'Pulsa Convertir texto y copia el resultado.'],
    faq: [
      ['¿Qué formatos puedo elegir?', 'Para textos normales, puedes elegir tipo oración, cada palabra en mayúscula, todo en mayúsculas o todo en minúsculas. Para código, camelCase, kebab-case o snake_case.'],
      ['¿Dónde se usa cada formato de código?', 'camelCase es habitual en los nombres de JavaScript, snake_case en Python y bases de datos, y kebab-case en direcciones web y CSS.'],
      ['¿Sigue las reglas del turco para la i y la I?', 'No. Usa la regla general, que convierte la i en I. En turco se usa İ, así que revisa esas letras si tu texto está en ese idioma.'],
    ],
  },
  'image-compressor': {
    title: 'Comprimir imágenes y fotos gratis sin subirlas',
    steps: [
      'Elige una imagen JPEG, PNG o WebP de hasta 50 MB.',
      'Elige JPEG o WebP y ajusta la calidad. También puedes indicar los píxeles del lado más largo.',
      'Pulsa Comprimir imagen, compara los tamaños y descarga el resultado.',
    ],
    faq: [
      ['¿Cómo puedo reducir mucho el peso de una foto?', 'Indica un tamaño máximo. Las fotos del móvil suelen ser mucho más grandes de lo que necesita una web o un correo, así que reducir los píxeles suele ayudar más que bajar la calidad. Puedes empezar con 1920 píxeles.'],
      ['¿Es mejor JPEG o WebP?', 'Los archivos WebP suelen ocupar menos y pueden ser transparentes. JPEG funciona casi en cualquier sitio, incluso en programas antiguos, pero las zonas transparentes se vuelven blancas.'],
      ['¿Elimina la ubicación de la foto?', 'Sí. El archivo nuevo se crea solo con la imagen, así que no se copian datos como la ubicación. Para quitarlos sin cambiar la calidad, usa el Visor y eliminador de metadatos.'],
    ],
  },
  'pdf-merger': {
    title: 'Unir PDF gratis, sin subir tus archivos',
    steps: ['Elige o suelta hasta 50 PDF, con un total de hasta 200 MB.', 'Usa las flechas para ordenarlos.', 'Pulsa Unir PDF y descarga el archivo nuevo.'],
    faq: [
      ['¿Se suben mis PDF?', 'No. Se unen en tu navegador y nunca salen de tu dispositivo. Es útil para contratos, facturas y trabajos de clase.'],
      ['¿Se pierde calidad al unirlos?', 'No. Las páginas se copian tal cual, así que el texto y las imágenes conservan su calidad. Puede que no se copien los marcadores ni algunas funciones de los formularios.'],
      ['¿Por qué no puedo añadir mi PDF?', 'Puede estar dañado o protegido con contraseña. Si conoces la contraseña, guarda una copia sin ella en tu programa de PDF y añade esa copia.'],
    ],
  },
  'qr-generator': {
    title: 'Crear códigos QR gratis que no caducan: PNG y SVG',
    steps: ['Escribe o pega un enlace o cualquier texto.', 'Elige un nivel de corrección de errores y pulsa Generar código QR.', 'Pruébalo con tu teléfono y descárgalo en PNG o SVG.'],
    faq: [
      ['¿Estos códigos QR caducan?', 'No. El texto o el enlace está dentro del código y no pasa por nuestro sitio. Un enlace solo deja de funcionar si se elimina o se mueve la página que abre.'],
      ['¿Descargo el PNG o el SVG?', 'Para imprimir, usa SVG, porque se ve nítido en cualquier tamaño. PNG funciona casi en cualquier sitio y puede tener hasta 2048 píxeles de ancho.'],
      ['¿Qué nivel de corrección de errores elijo?', 'Elige un nivel alto si el código puede rayarse o quedar parcialmente tapado, por ejemplo, en una pegatina. Un nivel bajo crea un código más sencillo, que se escanea mejor cuando es pequeño.'],
    ],
  },
  'pdf-splitter': {
    title: 'Dividir PDF y extraer páginas gratis',
    steps: ['Elige un PDF de hasta 200 MB.', 'Escribe las páginas que quieres conservar, como 1-3, 5, 8-.', 'Pulsa Crear nuevo PDF y descárgalo. El archivo original no cambia.'],
    faq: [
      ['¿Cómo elimino una página de un PDF?', 'Escribe todas las páginas menos la que quieres quitar. Por ejemplo, para quitar la página 4 de un PDF de 10 páginas, escribe 1-3, 5-10.'],
      ['¿Puedo cambiar el orden de las páginas?', 'Sí. Las páginas siguen el orden que escribas. Por ejemplo, 3, 1-2 pone primero la página 3.'],
      ['¿Guarda cada página en un archivo distinto?', 'No. Reúne todas las páginas que elijas en un solo PDF nuevo. Para crear varios archivos, usa la herramienta una vez para cada uno.'],
    ],
  },
  'images-to-pdf': {
    title: 'Convertir JPG, PNG y fotos a PDF gratis',
    steps: ['Añade hasta 50 imágenes JPEG, PNG o WebP, con un total de hasta 200 MB.', 'Ordénalas y elige A4, Carta (EE. UU.) o el mismo tamaño que cada imagen.', 'Pulsa Crear PDF y descárgalo.'],
    faq: [
      ['¿Puedo poner varias fotos en un solo PDF?', 'Sí. Cada foto ocupa su propia página, en el orden que elijas. Es útil para deberes, recibos y documentos escaneados.'],
      ['¿Se recortan las fotos?', 'No. Se ve la foto completa y nunca se deforma. En A4 y Carta, las fotos anchas usan páginas horizontales.'],
      ['¿Puedo añadir fotos HEIC del iPhone?', 'Todavía no. Primero guárdalas o expórtalas como JPEG y después añádelas aquí.'],
    ],
  },
  'audio-cutter': {
    title: 'Cortar audio y MP3 online o extraer audio de vídeo',
    steps: ['Elige un archivo de audio o vídeo de hasta 15 minutos y 200 MB.', 'Escribe el inicio y el fin, o usa la posición del reproductor.', 'Pulsa Cortar audio, escucha el fragmento y descárgalo.'],
    faq: [
      ['¿Por qué el fragmento es un archivo WAV?', 'WAV guarda el sonido decodificado sin volver a comprimirlo. Suele ocupar más que un MP3, pero se abre en la mayoría de los programas de audio.'],
      ['¿Puedo guardar el sonido de un vídeo?', 'Sí. Elige un vídeo y se usará solo su sonido. Para vídeos más largos o archivos más pequeños, prueba Solo el sonido en el Conversor de vídeo.'],
      ['¿Puedo crear un tono de llamada?', 'Puedes cortar la parte que quieras, pero quizá tu teléfono necesite otro formato. Por ejemplo, los tonos del iPhone no usan WAV.'],
    ],
  },
  'screen-recorder': {
    title: 'Grabar pantalla online gratis, sin marca de agua',
    steps: [
      'Activa la opción del micrófono si quieres grabar tu voz.',
      'Pulsa Iniciar la grabación y elige una pantalla, ventana o pestaña.',
      'Pulsa Detener la grabación y descarga el vídeo antes de salir de la página.',
    ],
    faq: [
      ['¿Puedo grabar el sonido del ordenador?', 'Depende de tu navegador, tu sistema y lo que quieras grabar. Si tu navegador puede compartir el sonido, verás esa opción al elegir lo que quieres grabar. Suele funcionar mejor al grabar una pestaña.'],
      ['¿Funciona en teléfonos?', 'Normalmente no, porque la mayoría de los navegadores para móviles no pueden grabar la pantalla. Muchos teléfonos tienen su propia grabadora.'],
      ['¿Cómo convierto la grabación a MP4?', 'Muchos navegadores guardan las grabaciones en WebM. Ábrela en nuestro Conversor de vídeo y elige MP4.'],
    ],
  },
  'csv-json-converter': {
    title: 'Convertir CSV a JSON y JSON a CSV gratis',
    steps: ['Elige CSV a JSON o JSON a CSV y pega tus datos.', 'Elige el separador. Si tus datos son CSV, la herramienta puede detectarlo.', 'Convierte los datos, lee los avisos si los hay y copia o descarga el resultado.'],
    faq: [
      ['¿Por qué Excel lo muestra todo en una sola columna?', 'Quizá tu versión de Excel necesite punto y coma, algo habitual en España, Turquía y gran parte de Europa. Elige punto y coma como separador y vuelve a convertir los datos.'],
      ['¿Los números como 007 pierden los ceros?', 'No al convertir de CSV a JSON, porque todos los valores se mantienen como texto. Pero si abres un CSV directamente en Excel, puede quitar los ceros. En ese caso, importa la columna como texto.'],
      ['¿Qué pasa con las listas que hay en el JSON?', 'Una celda CSV no puede contener una lista, así que las listas y los objetos anidados se escriben como texto JSON en la celda. La herramienta te avisa cuando ocurre.'],
    ],
  },
  'word-counter': {
    title: 'Contador de palabras, caracteres y tiempo de lectura',
    steps: ['Escribe o pega tu texto.', 'Consulta las palabras, los caracteres, las frases y los párrafos mientras escribes.', 'Pulsa Restablecer para empezar de nuevo.'],
    faq: [
      ['¿Los espacios cuentan como caracteres?', 'Verás el total con espacios y sin ellos. Comprueba cuál usa tu centro de estudios, sitio web o aplicación.'],
      ['¿Cómo se calcula el tiempo de lectura?', 'Se supone que lees 200 palabras por minuto. Un texto difícil o leído en voz alta suele llevar más tiempo.'],
      ['¿Por qué el número de frases es aproximado?', 'Un punto no siempre termina una frase. Las abreviaturas como «Dr.» pueden contarse como el final de una.'],
    ],
  },
  'password-generator': {
    title: 'Generador de contraseñas seguras y aleatorias gratis',
    steps: ['Elige una longitud de 8 a 128 caracteres.', 'Elige los tipos de caracteres. También puedes excluir los parecidos, como O y 0.', 'Pulsa Generar contraseña, cópiala y guárdala en un gestor de contraseñas.'],
    faq: [
      ['¿Guardáis mi contraseña?', 'No. Se crea en tu dispositivo con el generador aleatorio seguro de tu navegador. Nunca la recibimos.'],
      ['¿Qué longitud debe tener una contraseña?', 'Si usas un gestor de contraseñas, 16 caracteres o más es una buena opción. Hacerla más larga suele ayudar más que añadir uno o dos símbolos.'],
      ['¿Qué significan los bits?', 'Son una estimación de lo difícil que es adivinar la contraseña. Cada bit adicional duplica el número de contraseñas posibles.'],
    ],
  },
  'unit-converter': {
    title: 'Conversor de unidades: longitud, peso, temperatura…',
    steps: ['Elige un tipo, como longitud, peso o temperatura.', 'Escribe una cantidad y elige las unidades de origen y destino.', 'El resultado aparece mientras escribes. Pulsa Intercambiar para convertir en sentido contrario.'],
    faq: [
      ['¿Qué puedo convertir?', 'Longitud, peso, temperatura, volumen, área, velocidad, tiempo y tamaño de datos. Por ejemplo, centímetros a pulgadas, libras a kilogramos o Celsius a Fahrenheit.'],
      ['¿Por qué son distintos los galones de EE. UU. y del Reino Unido?', 'Tienen tamaños diferentes. El galón de EE. UU. equivale a unos 3,79 litros y el del Reino Unido, a unos 4,55 litros. Comprueba cuál usa tu receta o manual.'],
      ['¿Qué diferencia hay entre MB y MiB?', 'Aquí, un megabyte (MB) son 1 000 000 de bytes y un mebibyte (MiB), 1 048 576 bytes. Por eso un disco puede parecer más pequeño en un ordenador que cuenta de la segunda forma.'],
    ],
  },
  'fancy-text-generator': {
    title: 'Letras bonitas para copiar y pegar: 104 estilos',
    steps: ['Escribe hasta 500 caracteres.', 'Mira los estilos o elige un tipo, como Letras o Decorados.', 'Copia el que te guste y pégalo en tu perfil, publicación o juego.'],
    faq: [
      ['¿Puedo usarlas en Instagram, TikTok o Discord?', 'Normalmente sí. Los estilos se crean con caracteres especiales, así que se pegan como texto normal. Algunas aplicaciones bloquean o cambian ciertos caracteres, sobre todo en los nombres de usuario.'],
      ['¿Por qué algunas letras se ven como cuadrados?', 'El dispositivo o la aplicación que usas no puede mostrar ese carácter. Prueba otro estilo y comprueba también cómo se ve en el teléfono de otra persona.'],
      ['¿Funcionan las letras con acentos?', 'Sí. Letras como á, ñ y ü conservan sus marcas en muchos estilos. Las letras que un estilo no tiene se quedan como están.'],
    ],
  },
  'background-remover': {
    title: 'Quitar el fondo de una foto gratis, sin subirla',
    steps: [
      'Elige una foto JPEG, PNG o WebP de hasta 50 MB. El modelo de IA puede empezar a descargarse enseguida.',
      'Pulsa Eliminar fondo.',
      'Deja el fondo transparente o elige un color y descarga el PNG.',
    ],
    faq: [
      ['¿Se sube mi foto?', 'No. La IA funciona en tu dispositivo. La primera vez, tu navegador descarga el modelo de IA de Hugging Face (84 MB si usa la tarjeta gráfica o 42 MB si usa el procesador), pero tu foto no se envía allí.'],
      ['¿Por qué tarda más la primera vez?', 'La mayor parte de la espera se debe a la descarga del modelo. Tu navegador suele guardarlo, así que las siguientes fotos tardan menos. Con el procesador, cada foto puede tardar 20 segundos o más.'],
      ['¿Con qué fotos funciona mejor?', 'Con fotos nítidas de personas. También suele funcionar con mascotas y objetos sencillos, pero el cristal y los productos con brillos o estampados pueden quedar semitransparentes. Las fotos de más de unos 24 megapíxeles se reducen.'],
    ],
  },
  transcriber: {
    title: 'Transcribir audio y vídeo a texto gratis: 57 idiomas',
    steps: [
      'Elige un archivo de audio o vídeo de hasta 30 minutos y 200 MB.',
      'Elige el idioma hablado y el modelo de IA preciso o rápido, y pulsa Transcribir.',
      'Revisa el texto. Después, cópialo o descárgalo como texto, SRT o VTT.',
    ],
    faq: [
      ['¿Se sube mi grabación?', 'No. La IA funciona en tu dispositivo. La primera vez, tu navegador descarga de Hugging Face el modelo que elijas. Ocupa entre 76 y 240 MB, así que usa wifi si puedes.'],
      ['¿Puede crear subtítulos?', 'Sí. Descarga un archivo SRT o VTT y añádelo a tu vídeo en un reproductor, editor o sitio web que admita subtítulos. Antes, revisa el texto y los tiempos.'],
      ['¿Qué precisión tiene?', 'Funciona mejor cuando se habla con claridad. Los acentos, el ruido, varias personas hablando a la vez y algunos idiomas pueden causar más errores. Revisa siempre los nombres y los números. No indica quién habla.'],
    ],
  },
  'video-converter': {
    title: 'Comprimir vídeo y convertir a MP4 sin subirlo',
    steps: [
      'Elige un vídeo MP4, MOV, MKV, WebM o TS de hasta 2 GB.',
      'Elige MP4, MP4 más pequeño o Solo el sonido. Si quieres, indica el inicio y el fin.',
      'Pulsa Convertir. Mantén la pestaña abierta hasta que termine y descarga el archivo nuevo.',
    ],
    faq: [
      ['¿Cómo comprimo un vídeo a 10 MB?', 'Elige MP4 más pequeño y escribe 10. La herramienta calcula la calidad y el tamaño de imagen para que quepa. Los vídeos largos pueden verse borrosos si ocupan muy poco, así que ayuda acortarlos.'],
      ['¿Elimina la ubicación del vídeo?', 'Sí. El archivo nuevo no incluye la ubicación ni otras etiquetas guardadas con el vídeo. No cambia nada de lo que se ve o se oye en él.'],
      ['¿Por qué no se puede convertir mi vídeo?', 'La herramienta depende de los vídeos que admita tu navegador, así que no todos funcionan en todos los navegadores. Chrome y Edge suelen admitir más tipos. El archivo nuevo puede ocupar hasta 500 MB.'],
    ],
  },
  'photo-upscaler': {
    title: 'Ampliar fotos y mejorar su calidad con IA gratis',
    steps: [
      'Elige una foto JPEG, PNG o WebP de hasta 50 MB.',
      'Elige si quieres ampliarla 2 o 4 veces y pulsa Ampliar foto.',
      'Mira el resultado a tamaño real y descárgalo en PNG o JPEG.',
    ],
    faq: [
      ['¿Es mejor ampliar 2 o 4 veces?', 'Empieza con 2. El resultado suele ser más natural, sobre todo en las caras. Al ampliar 4 veces, la IA tiene que añadir más detalles y puede cambiar los ojos, las caras pequeñas y el texto.'],
      ['¿Qué tamaño puede tener mi foto?', 'Para ampliarla 2 veces, hasta unos 4 megapíxeles. Para ampliarla 4 veces, hasta 1 megapíxel aproximadamente. El resultado puede tener hasta unos 16,8 megapíxeles.'],
      ['¿Puede aclarar un texto ilegible o una cara borrosa?', 'No de forma fiable. La IA adivina los detalles que faltan y puede equivocarse. No uses el resultado como prueba ni para identificar a alguien.'],
    ],
  },
  'metadata-remover': {
    title: 'Eliminar ubicación y metadatos EXIF de fotos gratis',
    steps: [
      'Elige un archivo JPEG, PNG, WebP o PDF de hasta 100 MB.',
      'Consulta los datos ocultos que encuentra la herramienta, como la ubicación, las fechas, la cámara o el autor.',
      'Pulsa Eliminar datos ocultos y descarga el archivo limpio. El original no cambia.',
    ],
    faq: [
      ['¿Una foto puede mostrar dónde vivo?', 'Sí. Si tu cámara guarda la ubicación, una foto hecha en casa puede contener sus coordenadas. Algunas aplicaciones las eliminan al compartir la foto, pero otras no. Esta herramienta te avisa si encuentra datos de ubicación.'],
      ['¿Se pierde calidad al eliminar los datos EXIF?', 'No. Los datos de la imagen se copian tal cual, sin volver a guardarla. Se conservan el ajuste de rotación y la información de color para que se vea bien, pero se eliminan extras como los datos HDR.'],
      ['¿Funciona con PDF, fotos HEIC y vídeos?', 'Funciona con PDF, pero se conservan los comentarios, los datos de los formularios y los archivos adjuntos. Las fotos HEIC todavía no son compatibles. Para los vídeos, usa el Conversor de vídeo, que no copia la ubicación.'],
    ],
  },
  'web-toolkit': {
    title: 'Animaciones de carga, barras y botones CSS gratis',
    steps: [
      'Elige un tipo de efecto, como Animaciones de carga o Barras de progreso.',
      'Cambia el color, el tamaño y la velocidad. Las vistas previas se actualizan al momento.',
      'Pulsa Copiar código y pégalo en tu página, o abre Mostrar HTML y CSS para copiarlos por separado.',
    ],
    faq: [
      ['¿Puedo usar el código en mi sitio o en el de un cliente?', 'Sí, gratis y sin mencionar la fuente, también en proyectos comerciales. Además, puedes modificarlo y compartirlo. Se ofrece tal cual, sin garantías. Esto solo cubre el HTML y el CSS que te da esta herramienta.'],
      ['¿Necesito JavaScript o una biblioteca?', 'No para las animaciones, que solo usan HTML y CSS. Para mostrar un progreso real, tu propio código debe actualizar --value y aria-valuenow. También hay que actualizar el número del círculo. Los botones e interruptores necesitan tu propio código para hacer algo al usarlos.'],
      ['¿Puedo usar un efecto varias veces en una página?', 'Sí. Añade su CSS una vez y repite el HTML. Para cambiar el color de una copia, añade --color a su atributo style, por ejemplo style="--color: blue". Si ya tiene un atributo style, añádelo ahí. En los botones y las casillas, comprueba también que --text se lea bien sobre el nuevo color.'],
      ['¿Qué navegadores necesitan los efectos?', 'Usan CSS moderno, como color-mix(), así que los navegadores muy antiguos pueden mostrar mal algunos efectos. Comprueba tu página en los navegadores que usan tus visitantes.'],
    ],
  },
  'file-transfer': {
    title: 'Compartir archivos por enlace, gratis y cifrados',
    steps: [
      'Elige Subir y obtener un enlace y luego un archivo de hasta 100 MB.',
      'Copia tu enlace y envíalo. Funciona durante 7 días, aunque cierres esta página.',
      'Para archivos de hasta 2 GB, elige Enviar directamente y deja la página abierta hasta que se guarde el archivo.',
    ],
    faq: [
      ['¿Puede el sitio ver mis archivos?', 'No. Tu navegador cifra cada archivo y su nombre antes de subirlo, con una clave que solo está en el enlace. Ni nosotros ni Vercel, que guarda los archivos, podemos abrirlos.'],
      ['¿Cuánto tiempo se guardan los archivos?', 'Los archivos subidos se eliminan después de 7 días. Puedes eliminarlos antes desde esta página, en el dispositivo con el que los subiste. Los archivos enviados directamente nunca se guardan.'],
      ['¿Por qué no puedo subir archivos ahora?', 'El almacenamiento gratuito es pequeño, así que las subidas se pausan cuando está lleno o después de muchas subidas en un día. Las descargas también pueden pausarse tras mucho uso en un mes. Inténtalo más tarde o usa Enviar directamente.'],
      ['¿Y si alguien comparte algo dañino?', 'Usa Denunciar este archivo en la página de descarga. Los archivos con varias denuncias se bloquean hasta que se revisan. Este sitio no puede comprobar si los archivos tienen virus, así que abre solo archivos de personas de confianza.'],
      ['¿Puedo analizar un archivo en busca de virus?', 'Cuando el análisis está disponible, puedes analizar con VirusTotal un archivo descargado de hasta 4 MB. Esto sube el archivo a VirusTotal, que lo guarda y puede compartirlo, así que no analices archivos privados. Todo el sitio solo puede hacer unos pocos análisis por minuto, y un resultado limpio no demuestra que el archivo sea seguro.'],
    ],
  },
}

export default help
