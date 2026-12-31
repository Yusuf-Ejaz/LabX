import type { ExperimentId, ExperimentMetadata, ExperimentModule } from '../types/experiment'
import { EnergyGapLab } from '../../experiments/energy-gap/EnergyGapLab'
import { LaserDiffractionLab } from '../../experiments/laser-diffraction/LaserDiffractionLab'
import { NewtonsRingsLab } from '../../experiments/newtons-rings/NewtonsRingsLab'
import { OpticalFibreLab } from '../../experiments/optical-fibre/OpticalFibreLab'
import { PlancksConstantLab } from '../../experiments/plancks-constant/PlancksConstantLab'
import { PNJunctionLab } from '../../experiments/pn-junction/PNJunctionLab'
import { PolarimeterLab } from '../../experiments/polarimeter/PolarimeterLab'
import { ThermistorLab } from '../../experiments/thermistor/ThermistorLab'

export const SYLLABUS_EXPERIMENTS: ExperimentMetadata[] = [
  {
    id: 'newtons-rings',
    code: 'PHY-101',
    number: 1,
    title: "Newton's Rings",
    shortTitle: "Newton's Rings",
    category: 'Optics',
    status: 'ready',
    durationMinutes: 45,
    aim: 'Determine the radius of curvature (R) of a plano-convex lens using Newton’s rings formed in an air film with monochromatic light and a travelling microscope.',
    keyFormula: 'D²ₙ = 4 n λ R  ⇒  R = slope / (4λ)',
    primaryUnits: ['mm', 'cm', 'nm'],
    apparatus: ['Travelling microscope', 'Sodium vapour lamp', 'Plano-convex lens', '45° glass plate'],
    syllabusUnit: 'Unit I · Wave Optics',
  },
  {
    id: 'optical-fibre-na',
    code: 'PHY-102',
    number: 2,
    title: 'Optical Fibre Numerical Aperture',
    shortTitle: 'Optical Fibre NA',
    category: 'Optics',
    status: 'ready',
    durationMinutes: 35,
    aim: 'Measure the numerical aperture (NA) and acceptance angle of a step-index multimode optical fibre using far-field divergence spot diameter and compare with √(n₁² − n₂²).',
    keyFormula: 'NA = sin θₐ = D / √(D² + 4L²) = √(n₁² − n₂²)',
    primaryUnits: ['mm', '°'],
    apparatus: ['Laser diode source', 'Step-index fibre cable', 'Fibre chuck', 'Circular target screen'],
    syllabusUnit: 'Unit I · Fibre Optics',
  },
  {
    id: 'pn-junction-diode',
    code: 'PHY-103',
    number: 3,
    title: 'PN Junction Diode V-I Characteristics',
    shortTitle: 'PN Junction Diode',
    category: 'Semiconductors',
    status: 'ready',
    durationMinutes: 50,
    aim: 'Study forward and reverse bias V-I characteristics of Silicon and Germanium PN junction diodes; determine knee voltage, static/dynamic resistance, and ideality factor.',
    keyFormula: 'I = Iₛ [exp(Vⱼ / ηVₜ) − 1] + Vⱼ / Rₗₑₐₖ',
    primaryUnits: ['V', 'mA', 'µA', 'Ω'],
    apparatus: ['DC power supply', 'Si / Ge diode', 'Series resistor', 'Voltmeter', 'Milliammeter / Microammeter'],
    syllabusUnit: 'Unit II · Semiconductor Devices',
  },
  {
    id: 'plancks-constant',
    code: 'PHY-104',
    number: 4,
    title: "Planck's Constant using Photocell",
    shortTitle: "Planck's Constant",
    category: 'Modern Physics',
    status: 'ready',
    durationMinutes: 45,
    aim: 'Determine Planck’s constant (h) and photocathode work function (φ) by measuring the stopping potential of photoelectrons across Blue, Green, Orange, and Red frequencies.',
    keyFormula: 'eVs = hν − φ  ⇒  h = e × slope',
    primaryUnits: ['V', 'Hz', 'J·s', 'eV'],
    apparatus: ['Vacuum photocell', 'Blue/Green/Orange/Red sources', 'Variable DC supply', 'Voltmeter & microammeter'],
    syllabusUnit: 'Unit III · Quantum Mechanics',
  },
  {
    id: 'thermistor-characteristics',
    code: 'PHY-105',
    number: 5,
    title: 'Thermistor Characteristics',
    shortTitle: 'Thermistor',
    category: 'Thermal Physics',
    status: 'ready',
    durationMinutes: 40,
    aim: 'Determine the physical characteristics of an NTC thermistor by studying the variation of resistance with temperature (25–85 °C) and extracting material constant (β) and temperature coefficient (α).',
    keyFormula: 'R(T) = R₀ exp[β(1/T − 1/T₀)]  ⇒  slope = β',
    primaryUnits: ['Ω', '°C', 'K'],
    apparatus: ['NTC thermistor probe', 'Water bath heater', 'Digital ohmmeter', 'Thermometer'],
    syllabusUnit: 'Unit II · Solid-State Sensors',
  },
  {
    id: 'polarimeter-specific-rotation',
    code: 'PHY-106',
    number: 6,
    title: 'Specific Rotation using Polarimeter',
    shortTitle: 'Polarimeter',
    category: 'Optics',
    status: 'ready',
    durationMinutes: 40,
    aim: 'Determine the specific optical rotation (S) of optically active sugar solutions (Sucrose, D-Glucose, D-Fructose) using a Laurent half-shade polarimeter and sodium D-line source.',
    keyFormula: 'S = θ / (l · c)  [° · dm⁻¹ · (g/cm³)⁻¹]',
    primaryUnits: ['°', 'dm', 'g/cm³'],
    apparatus: ['Laurent half-shade polarimeter', 'Sodium lamp (589.3 nm)', '20 cm glass tube', 'Sugar solutions'],
    syllabusUnit: 'Unit I · Polarization',
  },
  {
    id: 'semiconductor-energy-gap',
    code: 'PHY-107',
    number: 7,
    title: 'Semiconductor Energy Gap',
    shortTitle: 'Energy Gap (E₉)',
    category: 'Semiconductors',
    status: 'ready',
    durationMinutes: 50,
    aim: 'Determine the forbidden energy gap (Eg) of an intrinsic semiconductor sample (Ge / Si) by measuring resistance variation with temperature (30–120 °C) and extracting Eg = 2 kB × slope from ln(R) vs 1/T.',
    keyFormula: 'R(T) = R₀ exp[Eg / (2 kB T)]  ⇒  Eg = 2 kB × slope',
    primaryUnits: ['eV', 'J', 'Ω', 'K'],
    apparatus: ['Intrinsic Ge/Si sample', 'Silicone-oil heating chamber', 'DC supply, voltmeter & milliammeter', 'Thermometer'],
    syllabusUnit: 'Unit II · Band Theory',
  },
  {
    id: 'laser-diffraction-grating',
    code: 'PHY-108',
    number: 8,
    title: 'Laser Wavelength using Diffraction Grating',
    shortTitle: 'Laser Diffraction',
    category: 'Optics',
    status: 'ready',
    durationMinutes: 35,
    aim: 'Determine the wavelength of a given laser source using a plane transmission diffraction grating (nλ = g sinθ, g = 2.54/N cm) in cm, m, and nm.',
    keyFormula: 'nλ = g sinθ  ·  λ = (2.54 sinθ) / (nN) cm',
    primaryUnits: ['nm', 'cm', 'm', '°'],
    apparatus: ['He-Ne / Diode laser', 'Transmission grating', 'Optical bench', 'White screen & cm scale'],
    syllabusUnit: 'Unit IV · Lasers & Diffraction',
  },
]

const MODULE_MAP: Partial<Record<ExperimentId, ExperimentModule['Component']>> = {
  'newtons-rings': NewtonsRingsLab,
  'optical-fibre-na': OpticalFibreLab,
  'pn-junction-diode': PNJunctionLab,
  'plancks-constant': PlancksConstantLab,
  'thermistor-characteristics': ThermistorLab,
  'polarimeter-specific-rotation': PolarimeterLab,
  'semiconductor-energy-gap': EnergyGapLab,
  'laser-diffraction-grating': LaserDiffractionLab,
}

export function getExperimentModule(id: ExperimentId): ExperimentModule | undefined {
  const metadata = SYLLABUS_EXPERIMENTS.find((exp) => exp.id === id)
  if (!metadata) return undefined
  return {
    metadata,
    Component: MODULE_MAP[id],
  }
}

export function getImplementedCount(): number {
  return SYLLABUS_EXPERIMENTS.filter((exp) => exp.status === 'ready').length
}
