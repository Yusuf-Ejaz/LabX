/**
 * Deterministically quantizes a true physical value to the instrument's
 * stated measurement resolution (least count). No random noise is added.
 */
export function quantizeToResolution(value: number, resolution: number): number {
  if (!Number.isFinite(value) || resolution <= 0) return value
  const decimals = decimalsForResolution(resolution)
  const quantized = Math.round(value / resolution) * resolution
  // Eliminate -0 and floating point representation residue
  const normalized = Math.abs(quantized) < resolution * 1e-6 ? 0 : quantized
  return Number(normalized.toFixed(decimals))
}

export function decimalsForResolution(resolution: number): number {
  if (!Number.isFinite(resolution) || resolution <= 0) return 2
  if (resolution >= 1) return 0
  const str = resolution.toString()
  if (str.includes('e-')) {
    return parseInt(str.split('e-')[1], 10)
  }
  const parts = str.split('.')
  return parts[1] ? parts[1].length : 0
}

export function formatReading(value: number, resolution: number): string {
  const q = quantizeToResolution(value, resolution)
  const decimals = decimalsForResolution(resolution)
  return q.toFixed(decimals)
}

export function formatScientific(value: number, significantDigits = 3): string {
  if (!Number.isFinite(value)) return '—'
  if (value === 0) return '0'
  const abs = Math.abs(value)
  if (abs >= 0.01 && abs < 10000) {
    return Number(value.toPrecision(significantDigits)).toString()
  }
  return value.toExponential(significantDigits - 1)
}
