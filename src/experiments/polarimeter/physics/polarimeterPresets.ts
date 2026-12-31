export interface PolarimeterSpec {
  wavelengthNm: number
  halfShadeAngleDeg: number
  scaleResolutionDeg: number
  minConcentrationGPerCm3: number
  maxConcentrationGPerCm3: number
  defaultTubeLengthCm: number
  minTubeLengthCm: number
  maxTubeLengthCm: number
  minAnalyzerDeg: number
  maxAnalyzerDeg: number
}

export const POLARIMETER_SPEC: PolarimeterSpec = {
  wavelengthNm: 589.3, // Sodium D-line doublet mean
  halfShadeAngleDeg: 6.0,
  scaleResolutionDeg: 0.1,
  minConcentrationGPerCm3: 0.0,
  maxConcentrationGPerCm3: 0.30,
  defaultTubeLengthCm: 20.0, // 2.00 dm standard Laurent tube
  minTubeLengthCm: 10.0,
  maxTubeLengthCm: 25.0,
  minAnalyzerDeg: -35.0,
  maxAnalyzerDeg: 65.0,
}

export interface OpticalSolutionPreset {
  id: 'sucrose' | 'glucose' | 'fructose'
  name: string
  shortLabel: string
  /** Specific rotation at sodium D-line (589.3 nm), 20–25 °C [deg · dm⁻¹ · (g/cm³)⁻¹] */
  specificRotation: number
  opticalActivity: 'Dextrorotatory (+)' | 'Levorotatory (−)'
  note: string
}

export const OPTICAL_SOLUTION_PRESETS: OpticalSolutionPreset[] = [
  {
    id: 'sucrose',
    name: 'Sucrose (Cane Sugar) Solution',
    shortLabel: 'Sucrose (+66.5°)',
    specificRotation: 66.5,
    opticalActivity: 'Dextrorotatory (+)',
    note: 'Standard MANUU B.Tech lab sample; rotates plane of polarization clockwise (+).',
  },
  {
    id: 'glucose',
    name: 'D-Glucose (Dextrose) Solution',
    shortLabel: 'D-Glucose (+52.7°)',
    specificRotation: 52.7,
    opticalActivity: 'Dextrorotatory (+)',
    note: 'Monosaccharide with smaller positive rotation than sucrose.',
  },
  {
    id: 'fructose',
    name: 'D-Fructose (Levulose) Solution',
    shortLabel: 'D-Fructose (−92.4°)',
    specificRotation: -92.4,
    opticalActivity: 'Levorotatory (−)',
    note: 'Rotates plane of polarization counter-clockwise (−).',
  },
]
