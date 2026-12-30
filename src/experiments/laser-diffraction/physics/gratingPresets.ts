export interface GratingLaserPreset {
  id: string
  name: string
  wavelengthNm: number
  note: string
}

export const GRATING_LASER_PRESETS: GratingLaserPreset[] = [
  {
    id: 'hene-red',
    name: 'He-Ne Red',
    wavelengthNm: 632.8,
    note: 'Standard undergraduate Helium-Neon gas laser',
  },
  {
    id: 'diode-red',
    name: 'Red Diode',
    wavelengthNm: 650.0,
    note: 'Common semiconductor red laser pointer/module',
  },
  {
    id: 'dpss-green',
    name: 'Green DPSS',
    wavelengthNm: 532.0,
    note: 'Frequency-doubled Nd:YAG green laser',
  },
  {
    id: 'diode-blue',
    name: 'Blue Diode',
    wavelengthNm: 450.0,
    note: 'Short-wavelength semiconductor blue laser',
  },
]

export interface GratingDensityPreset {
  id: string
  label: string
  linesPerInch: number
  linesPerMmNote: string
}

export const GRATING_DENSITY_PRESETS: GratingDensityPreset[] = [
  { id: '15000', label: '15,000 LPI', linesPerInch: 15000, linesPerMmNote: '≈ 591 lines/mm' },
  { id: '12700', label: '12,700 LPI', linesPerInch: 12700, linesPerMmNote: '= 500 lines/mm' },
  { id: '10000', label: '10,000 LPI', linesPerInch: 10000, linesPerMmNote: '≈ 394 lines/mm' },
  { id: '7500', label: '7,500 LPI', linesPerInch: 7500, linesPerMmNote: '≈ 295 lines/mm' },
  { id: '5000', label: '5,000 LPI', linesPerInch: 5000, linesPerMmNote: '≈ 197 lines/mm' },
]

export const CM_PER_INCH = 2.54

export interface GratingScaleSpec {
  /** Grating-to-screen distance D least count (cm) */
  distanceLeastCountCm: number
  /** Spot displacement xL, xR least count (cm) — 1 mm steel metre rule */
  displacementLeastCountCm: number
  /** Distance uncertainty (cm) */
  distanceUncertaintyCm: number
  /** Single-side displacement uncertainty (cm) */
  displacementUncertaintyCm: number
  minDistanceCm: number
  maxDistanceCm: number
}

export const SCALE_SPEC: GratingScaleSpec = {
  distanceLeastCountCm: 0.1,
  displacementLeastCountCm: 0.1,
  distanceUncertaintyCm: 0.1,
  displacementUncertaintyCm: 0.1,
  minDistanceCm: 20,
  maxDistanceCm: 100,
}
