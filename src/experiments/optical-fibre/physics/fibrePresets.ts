export interface FibrePreset {
  id: string
  name: string
  shortLabel: string
  coreIndex: number
  claddingIndex: number
  coreDiameterUm: number
  description: string
}

export const FIBRE_PRESETS: FibrePreset[] = [
  {
    id: 'pmma-multimode',
    name: 'PMMA Polymer Multimode (Lab Kit)',
    shortLabel: 'PMMA (0.51 NA)',
    coreIndex: 1.492,
    claddingIndex: 1.402,
    coreDiameterUm: 980,
    description: 'Standard acrylic step-index optical fibre used in undergraduate NA kits.',
  },
  {
    id: 'silica-high-na',
    name: 'Silica High-NA Multimode',
    shortLabel: 'High-NA Silica (0.39)',
    coreIndex: 1.460,
    claddingIndex: 1.407,
    coreDiameterUm: 200,
    description: 'Fluorine-doped cladding silica fibre for spectroscopy and short-haul links.',
  },
  {
    id: 'silica-standard',
    name: 'Standard Silica Multimode',
    shortLabel: 'Silica (0.22 NA)',
    coreIndex: 1.460,
    claddingIndex: 1.443,
    coreDiameterUm: 62.5,
    description: 'Classic glass step-index fibre for laboratory optics and instrumentation.',
  },
  {
    id: 'telecom-narrow',
    name: 'Low-NA Telecom Class',
    shortLabel: 'Low-NA (0.14 NA)',
    coreIndex: 1.452,
    claddingIndex: 1.445,
    coreDiameterUm: 10,
    description: 'Narrow acceptance cone representative of low-dispersion long-haul fibres.',
  },
]

export interface LaserPreset {
  id: string
  name: string
  wavelengthNm: number
  colorHex: string
}

export const LASER_PRESETS: LaserPreset[] = [
  { id: 'red-diode', name: 'Red Diode Laser', wavelengthNm: 650, colorHex: '#dc2626' },
  { id: 'hene', name: 'He-Ne Red', wavelengthNm: 632.8, colorHex: '#ef4444' },
  { id: 'green-dpss', name: 'Green DPSS', wavelengthNm: 532, colorHex: '#16a34a' },
  { id: 'blue-diode', name: 'Blue Diode', wavelengthNm: 450, colorHex: '#2563eb' },
]

export interface RulerResolutionSpec {
  distanceLeastCountMm: number
  diameterLeastCountMm: number
  distanceUncertaintyMm: number
  diameterUncertaintyMm: number
  minDistanceMm: number
  maxDistanceMm: number
}

export const RULER_SPEC: RulerResolutionSpec = {
  distanceLeastCountMm: 0.5,
  diameterLeastCountMm: 0.5,
  distanceUncertaintyMm: 0.5,
  diameterUncertaintyMm: 0.5,
  minDistanceMm: 10,
  maxDistanceMm: 60,
}

export const AIR_REFRACTIVE_INDEX = 1.0
