export interface ThermistorPreset {
  id: string
  name: string
  shortLabel: string
  /** Reference resistance R0 at T0 = 298.15 K (25.0 °C) in Ohms */
  r0Ohm: number
  /** Reference temperature T0 in Kelvin */
  t0Kelvin: number
  /** Material constant beta in Kelvin */
  betaKelvin: number
  description: string
}

export const REFERENCE_TEMP_C = 25.0
export const REFERENCE_TEMP_K = 298.15

export const THERMISTOR_PRESETS: ThermistorPreset[] = [
  {
    id: 'ntc-10k-b3950',
    name: '10 kΩ NTC Glass-Bead Thermistor (B3950)',
    shortLabel: '10 kΩ · β=3950 K',
    r0Ohm: 10000,
    t0Kelvin: REFERENCE_TEMP_K,
    betaKelvin: 3950,
    description: 'Standard undergraduate laboratory NTC thermistor used for water-bath characterization.',
  },
  {
    id: 'ntc-4k7-b3435',
    name: '4.7 kΩ NTC Disc Thermistor (B3435)',
    shortLabel: '4.7 kΩ · β=3435 K',
    r0Ohm: 4700,
    t0Kelvin: REFERENCE_TEMP_K,
    betaKelvin: 3435,
    description: 'Medium-resistance NTC thermistor with lower sensitivity slope.',
  },
  {
    id: 'ntc-1k-b3600',
    name: '1 kΩ NTC Probe Thermistor (B3600)',
    shortLabel: '1 kΩ · β=3600 K',
    r0Ohm: 1000,
    t0Kelvin: REFERENCE_TEMP_K,
    betaKelvin: 3600,
    description: 'Low-resistance bead suitable for bridge and DMM resistance labs.',
  },
]

export const WATER_BATH_SPEC = {
  /** Safe undergraduate water-bath minimum ambient temperature (°C) */
  minTempC: 25.0,
  /** Safe maximum temperature below boiling point (°C) */
  maxTempC: 85.0,
  /** Digital thermometer least count (°C) */
  thermometerResolutionC: 0.1,
  /** Digital ohmmeter least count (Ω) */
  ohmmeterResolutionOhm: 1,
} as const
