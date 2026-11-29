export interface Unit {
  id: string
  label: string
  /** How many base units one of this unit is. Not used for temperature. */
  factor: number
}

export interface UnitGroup {
  id: string
  label: string
  units: Unit[]
  /** The units selected first. */
  from: string
  to: string
}

const u = (id: string, label: string, factor: number): Unit => ({ id, label, factor })

// Factors are exact by definition unless noted.
export const UNIT_GROUPS: UnitGroup[] = [
  {
    id: 'length', label: 'Length', from: 'cm', to: 'in',
    units: [
      u('mm', 'Millimeters (mm)', 0.001), u('cm', 'Centimeters (cm)', 0.01), u('m', 'Meters (m)', 1),
      u('km', 'Kilometers (km)', 1000), u('in', 'Inches (in)', 0.0254), u('ft', 'Feet (ft)', 0.3048),
      u('yd', 'Yards (yd)', 0.9144), u('mi', 'Miles (mi)', 1609.344), u('nmi', 'Nautical miles', 1852),
    ],
  },
  {
    id: 'weight', label: 'Weight', from: 'kg', to: 'lb',
    units: [
      u('mg', 'Milligrams (mg)', 1e-6), u('g', 'Grams (g)', 0.001), u('kg', 'Kilograms (kg)', 1),
      u('t', 'Metric tons (t)', 1000), u('oz', 'Ounces (oz)', 0.028349523125),
      u('lb', 'Pounds (lb)', 0.45359237), u('st', 'Stone (st)', 6.35029318),
    ],
  },
  {
    id: 'temperature', label: 'Temperature', from: 'c', to: 'f',
    units: [u('c', 'Celsius (°C)', 1), u('f', 'Fahrenheit (°F)', 1), u('k', 'Kelvin (K)', 1)],
  },
  {
    id: 'volume', label: 'Volume', from: 'l', to: 'usgal',
    units: [
      u('ml', 'Milliliters (ml)', 0.001), u('l', 'Liters (l)', 1), u('m3', 'Cubic meters (m³)', 1000),
      u('ustsp', 'US teaspoons', 0.00492892159375), u('ustbsp', 'US tablespoons', 0.01478676478125),
      u('usfloz', 'US fluid ounces', 0.0295735295625), u('uscup', 'US cups', 0.2365882365),
      u('uspt', 'US pints', 0.473176473), u('usgal', 'US gallons', 3.785411784),
      u('ukpt', 'UK pints', 0.56826125), u('ukgal', 'UK gallons', 4.54609),
    ],
  },
  {
    id: 'area', label: 'Area', from: 'm2', to: 'ft2',
    units: [
      u('cm2', 'Square centimeters (cm²)', 0.0001), u('m2', 'Square meters (m²)', 1),
      u('ha', 'Hectares (ha)', 10000), u('km2', 'Square kilometers (km²)', 1e6),
      u('ft2', 'Square feet (ft²)', 0.09290304), u('acre', 'Acres', 4046.8564224),
      u('mi2', 'Square miles (mi²)', 2589988.110336),
    ],
  },
  {
    id: 'speed', label: 'Speed', from: 'kmh', to: 'mph',
    units: [
      u('ms', 'Meters per second (m/s)', 1), u('kmh', 'Kilometers per hour (km/h)', 1 / 3.6),
      u('mph', 'Miles per hour (mph)', 0.44704), u('kn', 'Knots (kn)', 1852 / 3600),
    ],
  },
  {
    id: 'time', label: 'Time', from: 'h', to: 'min',
    units: [
      u('ms', 'Milliseconds (ms)', 0.001), u('s', 'Seconds (s)', 1), u('min', 'Minutes (min)', 60),
      u('h', 'Hours (h)', 3600), u('d', 'Days', 86400), u('wk', 'Weeks', 604800),
    ],
  },
  {
    id: 'data', label: 'Data size', from: 'gb', to: 'gib',
    units: [
      u('bit', 'Bits', 0.125), u('b', 'Bytes (B)', 1), u('kb', 'Kilobytes (kB, 1000 B)', 1e3),
      u('mb', 'Megabytes (MB, 1000 kB)', 1e6), u('gb', 'Gigabytes (GB, 1000 MB)', 1e9),
      u('tb', 'Terabytes (TB, 1000 GB)', 1e12), u('kib', 'Kibibytes (KiB, 1024 B)', 1024),
      u('mib', 'Mebibytes (MiB, 1024 KiB)', 1024 ** 2), u('gib', 'Gibibytes (GiB, 1024 MiB)', 1024 ** 3),
      u('tib', 'Tebibytes (TiB, 1024 GiB)', 1024 ** 4),
    ],
  },
]

/**
 * Read a number typed with a dot or a comma as the decimal mark. "1,000" is
 * refused because it could mean 1000 or 1, and guessing wrong would make the
 * answer a thousand times off.
 */
export function parseAmount(raw: string): { ok: true; value: number } | { ok: false; message: string } {
  const text = raw.trim().replace(/^−/, '-')
  if (!text) return { ok: false, message: 'Enter a number.' }
  if (/^[+-]?[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(text)) {
    const plain = text.replace(/,/g, '')
    return {
      ok: false,
      message: `"${text}" is unclear. For thousands, type ${plain} without commas. For decimals, use a dot.`,
    }
  }
  if (!/^[+-]?(\d+([.,]\d*)?|[.,]\d+)(e[+-]?\d+)?$/i.test(text)) {
    return { ok: false, message: 'Enter a number, such as 12.5. Leave out spaces and thousands separators.' }
  }
  const value = Number(text.replace(',', '.'))
  return Number.isFinite(value) ? { ok: true, value } : { ok: false, message: 'That number is too large.' }
}

const toCelsius: Record<string, (v: number) => number> = {
  c: (v) => v,
  f: (v) => ((v - 32) * 5) / 9,
  k: (v) => v - 273.15,
}
const fromCelsius: Record<string, (v: number) => number> = {
  c: (v) => v,
  f: (v) => (v * 9) / 5 + 32,
  k: (v) => v + 273.15,
}

export function convertUnit(
  groupId: string,
  value: number,
  fromId: string,
  toId: string,
): { ok: true; value: number } | { ok: false; message: string } {
  const group = UNIT_GROUPS.find((g) => g.id === groupId)
  const from = group?.units.find((x) => x.id === fromId)
  const to = group?.units.find((x) => x.id === toId)
  if (!from || !to) return { ok: false, message: 'Choose two units.' }

  let result: number
  if (groupId === 'temperature') {
    const celsius = toCelsius[fromId](value)
    // The small allowance is for rounding, such as -459.67 °F.
    if (celsius < -273.15 - 1e-9) {
      return { ok: false, message: 'That is below absolute zero (−273.15 °C), the lowest possible temperature.' }
    }
    result = fromId === toId ? value : fromCelsius[toId](celsius)
    // Adding and subtracting offsets leaves noise near zero, such as 5e-14.
    if (Math.abs(result) < 1e6) result = Number(result.toFixed(9))
  } else {
    if (value < 0) return { ok: false, message: `${group!.label} cannot be negative.` }
    result = fromId === toId ? value : (value * from.factor) / to.factor
  }
  return Number.isFinite(result) ? { ok: true, value: result } : { ok: false, message: 'The result is too large.' }
}

/** Up to 10 significant digits, without rounding noise such as 0.30000000000000004. */
export function formatAmount(value: number): string {
  return String(Number(value.toPrecision(10)))
}
