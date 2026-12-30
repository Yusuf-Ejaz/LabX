export const ELEMENTARY_CHARGE_C = 1.602176634e-19
export const ACCEPTED_PLANCK_JS = 6.62607015e-34
export const SPEED_OF_LIGHT_MS = 2.99792458e8

export type LightColourId = 'blue' | 'green' | 'orange' | 'red'

export interface LightSourcePreset {
  id: LightColourId
  label: string
  /** Exact specified experimental frequency (Hz) — DO NOT ALTER */
  frequencyHz: number
  /** Approximate optical wavelength c / nu (nm) for visual reference */
  wavelengthNm: number
  colorHex: string
  glowHex: string
}

export const LIGHT_SOURCES: LightSourcePreset[] = [
  {
    id: 'blue',
    label: 'Blue',
    frequencyHz: 7.406e14,
    wavelengthNm: SPEED_OF_LIGHT_MS / 7.406e14 * 1e9,
    colorHex: '#2563eb',
    glowHex: '#60a5fa',
  },
  {
    id: 'green',
    label: 'Green',
    frequencyHz: 6.0e14,
    wavelengthNm: SPEED_OF_LIGHT_MS / 6.0e14 * 1e9,
    colorHex: '#16a34a',
    glowHex: '#4ade80',
  },
  {
    id: 'orange',
    label: 'Orange',
    frequencyHz: 5.26e14,
    wavelengthNm: SPEED_OF_LIGHT_MS / 5.26e14 * 1e9,
    colorHex: '#ea580c',
    glowHex: '#fb923c',
  },
  {
    id: 'red',
    label: 'Red',
    frequencyHz: 4.68e14,
    wavelengthNm: SPEED_OF_LIGHT_MS / 4.68e14 * 1e9,
    colorHex: '#dc2626',
    glowHex: '#f87171',
  },
]

export interface PhotocathodePreset {
  id: string
  name: string
  shortLabel: string
  /** Work function phi in electron-volts (eV) */
  workFunctionEv: number
  description: string
}

export const PHOTOCATHODE_PRESETS: PhotocathodePreset[] = [
  {
    id: 'cesium-oxide',
    name: 'Cs–O–Ag / S-1 Lab Photocell',
    shortLabel: 'Lab Photocell (1.65 eV)',
    workFunctionEv: 1.65,
    description:
      'Red-sensitive coated photocathode allowing meaningful stopping-potential measurements across all four supplied frequencies (Blue, Green, Orange, Red).',
  },
  {
    id: 'potassium',
    name: 'Potassium (K) Cathode',
    shortLabel: 'Potassium (2.29 eV)',
    workFunctionEv: 2.29,
    description: 'Higher work function: Orange and Red fall below threshold (no emission).',
  },
  {
    id: 'sodium',
    name: 'Sodium (Na) Cathode',
    shortLabel: 'Sodium (2.36 eV)',
    workFunctionEv: 2.36,
    description: 'Demonstrates sharp threshold cutoff where only Blue and Green emit photoelectrons.',
  },
]

export const PHOTOCELL_METER_SPEC = {
  voltmeterResolutionV: 0.01,
  voltmeterMinV: -2.0,
  voltmeterMaxV: 2.0,
  microammeterResolutionUa: 0.01,
  microammeterMaxUa: 15.0,
  /** Saturation current at 100% relative intensity (uA) */
  baseSaturationCurrentUa: 12.0,
  /** Accelerating collector voltage at which photocurrent smoothly saturates (V) */
  saturationVoltageV: 0.8,
} as const
