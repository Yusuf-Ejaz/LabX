/** Exact SI 2019 physical constants */
export const BOLTZMANN_K_J_PER_K = 1.380649e-23
export const ELECTRON_CHARGE_C = 1.602176634e-19
export const KB_EV_PER_K = BOLTZMANN_K_J_PER_K / ELECTRON_CHARGE_C

export const REFERENCE_TEMP_K = 300.0
export const REFERENCE_TEMP_C = REFERENCE_TEMP_K - 273.15

export interface ChamberSpec {
  minTempC: number
  maxTempC: number
  thermometerResolutionC: number
  voltmeterResolutionV: number
  ammeterResolutionMA: number
  defaultBiasV: number
  minBiasV: number
  maxBiasV: number
}

export const CHAMBER_SPEC: ChamberSpec = {
  minTempC: 30.0,
  maxTempC: 120.0,
  thermometerResolutionC: 0.1,
  voltmeterResolutionV: 0.01,
  ammeterResolutionMA: 0.001,
  defaultBiasV: 2.0,
  minBiasV: 0.5,
  maxBiasV: 5.0,
}

export interface SemiconductorPreset {
  id: 'ge' | 'si'
  name: string
  symbol: string
  shortLabel: string
  /** Idealized model energy-gap reference parameter at 300 K (eV) */
  energyGapEv: number
  /** Chosen geometric sample resistance at T_ref = 300 K (Ω) */
  rRefOhm: number
  note: string
}

export const SEMICONDUCTOR_PRESETS: SemiconductorPreset[] = [
  {
    id: 'ge',
    name: 'Germanium (Intrinsic Model)',
    symbol: 'Ge',
    shortLabel: 'Ge (Eg = 0.67 eV · R₃₀₀ = 1 kΩ)',
    energyGapEv: 0.67,
    rRefOhm: 1000,
    note: 'Standard B.Tech lab material; clear exponential resistance drop between 30 °C and 120 °C.',
  },
  {
    id: 'si',
    name: 'Silicon (Intrinsic Model)',
    symbol: 'Si',
    shortLabel: 'Si (Eg = 1.12 eV · R₃₀₀ = 25 kΩ)',
    energyGapEv: 1.12,
    rRefOhm: 25000,
    note: 'Wider band gap causes steeper ln(R) vs 1/T slope and much higher room-temperature resistance.',
  },
]
