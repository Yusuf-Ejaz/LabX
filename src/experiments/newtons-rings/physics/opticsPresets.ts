export interface WavelengthPreset {
  id: string
  name: string
  sourceLabel: string
  wavelengthNm: number
  note: string
}

export const WAVELENGTH_PRESETS: WavelengthPreset[] = [
  {
    id: 'sodium-d',
    name: 'Sodium D-line',
    sourceLabel: 'Sodium vapour lamp',
    wavelengthNm: 589.3,
    note: 'Mean of D₁ (589.6 nm) and D₂ (589.0 nm) yellow doublet',
  },
  {
    id: 'mercury-green',
    name: 'Mercury Green',
    sourceLabel: 'Mercury lamp + green filter',
    wavelengthNm: 546.1,
    note: 'Sharp e-line spectral emission',
  },
  {
    id: 'hene-red',
    name: 'He-Ne Red',
    sourceLabel: 'Helium-Neon source',
    wavelengthNm: 632.8,
    note: 'Coherent red reference line',
  },
  {
    id: 'mercury-violet',
    name: 'Mercury Blue-Violet',
    sourceLabel: 'Mercury lamp + blue filter',
    wavelengthNm: 435.8,
    note: 'g-line short-wavelength emission',
  },
]

export const RADIUS_PRESETS_CM = [
  { label: '50 cm', valueCm: 50 },
  { label: '75 cm', valueCm: 75 },
  { label: '100 cm', valueCm: 100 },
  { label: '150 cm', valueCm: 150 },
  { label: '200 cm', valueCm: 200 },
] as const

export interface MicroscopeSpec {
  /** Main scale smallest division (mm) */
  mainScaleDivMm: number
  /** Number of vernier scale divisions coinciding with (N-1) main scale divisions */
  vernierDivisions: number
  /** Least count = mainScaleDivMm / vernierDivisions (mm) */
  leastCountMm: number
  /** Position uncertainty per vernier alignment (mm) */
  readingUncertaintyMm: number
  /** Arbitrary realistic main-scale reference position of optical center x0 (mm) */
  defaultCenterScaleMm: number
  /** Half-width of visible eyepiece field of view relative to ring center (mm) */
  fieldHalfWidthMm: number
  /** Maximum microscope carriage travel relative to ring center (mm) */
  travelHalfRangeMm: number
}

export const MICROSCOPE_SPEC: MicroscopeSpec = {
  mainScaleDivMm: 0.5,
  vernierDivisions: 50,
  leastCountMm: 0.01,
  readingUncertaintyMm: 0.01,
  defaultCenterScaleMm: 10.0,
  fieldHalfWidthMm: 7.5,
  travelHalfRangeMm: 7.5,
}
