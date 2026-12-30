export type DiodeMaterialId = 'silicon' | 'germanium'

export type BiasMode = 'forward' | 'reverse'

export interface DiodeParameters {
  id: DiodeMaterialId
  name: string
  partExample: string
  symbol: 'Si' | 'Ge'
  /** Reference saturation current Is0 at T0 = 298.15 K (in amperes) */
  is0Amps: number
  /** Emission / ideality factor η (dimensionless, typically 1 to 2) */
  idealityFactor: number
  /** Bandgap energy Eg (in eV) for temperature scaling of Is(T) */
  bandgapEv: number
  /** Ohmic bulk / contact series resistance rb inside diode package (in Ω) */
  bulkResistanceOhm: number
  /** Parallel surface/package leakage resistance R_leak (in Ω) */
  leakageResistanceOhm: number
  /** Typical textbook forward knee voltage at 25 °C (in V) */
  nominalKneeVolts: number
  /** Typical datasheet reverse repetitive peak voltage VRRM (in V) */
  vrrmVolts: number
  /** Safe continuous power dissipation rating for thermal warning (in mW) */
  maxPowerMw: number
}

export const REFERENCE_TEMP_K = 298.15 // 25.0 °C

export const BOLTZMANN_J_PER_K = 1.380649e-23
export const ELEMENTARY_CHARGE_C = 1.602176634e-19
export const THERMAL_VOLTAGE_PER_K = BOLTZMANN_J_PER_K / ELEMENTARY_CHARGE_C // ≈ 8.617333262e-5 V/K

export const DIODE_PRESETS: Record<DiodeMaterialId, DiodeParameters> = {
  silicon: {
    id: 'silicon',
    name: 'Silicon PN Junction Diode',
    partExample: '1N4007-class rectifier',
    symbol: 'Si',
    is0Amps: 2.5e-9, // 2.5 nA at 25 °C
    idealityFactor: 1.75,
    bandgapEv: 1.12,
    bulkResistanceOhm: 1.5,
    leakageResistanceOhm: 20e6, // 20 MΩ surface leakage path
    nominalKneeVolts: 0.65,
    vrrmVolts: 1000,
    maxPowerMw: 500,
  },
  germanium: {
    id: 'germanium',
    name: 'Germanium PN Junction Diode',
    partExample: 'OA79-class point-contact',
    symbol: 'Ge',
    is0Amps: 2.0e-6, // 2.0 µA at 25 °C
    idealityFactor: 1.25,
    bandgapEv: 0.67,
    bulkResistanceOhm: 4.0,
    leakageResistanceOhm: 2.5e6, // 2.5 MΩ surface leakage path
    nominalKneeVolts: 0.25,
    vrrmVolts: 45,
    maxPowerMw: 200,
  },
}

export const STANDARD_SERIES_RESISTORS = [
  { valueOhm: 100, label: '100 Ω', colorBands: ['Brown', 'Black', 'Brown', 'Gold'] },
  { valueOhm: 220, label: '220 Ω', colorBands: ['Red', 'Red', 'Brown', 'Gold'] },
  { valueOhm: 330, label: '330 Ω', colorBands: ['Orange', 'Orange', 'Brown', 'Gold'] },
  { valueOhm: 470, label: '470 Ω', colorBands: ['Yellow', 'Violet', 'Brown', 'Gold'] },
  { valueOhm: 1000, label: '1 kΩ', colorBands: ['Brown', 'Black', 'Red', 'Gold'] },
] as const

export interface MeterResolutionSpec {
  voltmeterRangeLabel: string
  voltmeterMaxV: number
  voltmeterResolutionV: number
  ammeterLabel: string
  ammeterRangeLabel: string
  ammeterUnit: 'mA' | 'µA'
  ammeterMaxDisplay: number
  ammeterResolutionDisplay: number
}

export const METER_SPECS: Record<BiasMode, MeterResolutionSpec> = {
  forward: {
    voltmeterRangeLabel: '0–5.00 V DC',
    voltmeterMaxV: 5,
    voltmeterResolutionV: 0.01,
    ammeterLabel: 'Milliammeter',
    ammeterRangeLabel: '0–20.00 mA DC',
    ammeterUnit: 'mA',
    ammeterMaxDisplay: 20,
    ammeterResolutionDisplay: 0.01,
  },
  reverse: {
    voltmeterRangeLabel: '0–30.0 V DC',
    voltmeterMaxV: 30,
    voltmeterResolutionV: 0.1,
    ammeterLabel: 'Microammeter',
    ammeterRangeLabel: '0–200.0 µA DC',
    ammeterUnit: 'µA',
    ammeterMaxDisplay: 200,
    ammeterResolutionDisplay: 0.1,
  },
}
