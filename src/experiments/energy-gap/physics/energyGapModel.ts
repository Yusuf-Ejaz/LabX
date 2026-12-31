import { quantizeToResolution } from '../../../core/utils/format'
import {
  BOLTZMANN_K_J_PER_K,
  CHAMBER_SPEC,
  ELECTRON_CHARGE_C,
  KB_EV_PER_K,
  REFERENCE_TEMP_K,
} from './energyGapPresets'

export type ObservationSource = 'simulated' | 'user'
export type ThermalAction = 'idle' | 'heating' | 'cooling'

export interface EnergyGapObservation {
  id: string
  timestamp: number
  source: ObservationSource
  temperatureC: number
  /** Measured or manually entered sample resistance (Ω) */
  resistanceOhm: number
  /** Circuit voltage reading across sample (V) */
  voltageV?: number
  /** Circuit current reading through sample (mA) */
  currentMA?: number
  /** Reference model Eg active when simulated reading was captured (eV) */
  modelEgEv: number
  note?: string
}

export interface EnergyGapSolution {
  temperatureC: number
  temperatureK: number
  invTempK: number
  energyGapEv: number
  energyGapJ: number
  rRefOhm: number
  r0ConstantOhm: number
  biasVoltageV: number
  /** Exact model resistance R(T) = R0 * exp[Eg / (2 kB T)] (Ω) */
  resistanceExactOhm: number
  /** Exact current I = V / R (mA) */
  currentExactMA: number
  /** Quantized voltmeter reading (LC 0.01 V) */
  voltmeterReadingV: number
  /** Quantized ammeter reading (LC 0.001 mA = 1 µA) */
  ammeterReadingMA: number
  /** Instrument-consistent measured resistance R = V_read / I_read (Ω) */
  resistanceMeasuredOhm: number
  lnResistance: number
  /** Relative intrinsic carrier index exp[-Eg/(2kBT)] normalized to 300 K */
  relativeCarrierDensity: number
  /** Fractional conductivity increase factor relative to 300 K */
  relativeConductivity: number
}

export interface EnergyGapCurvePoint {
  tempC: number
  tempK: number
  invT: number
  rOhm: number
  lnR: number
}

export function celsiusToKelvin(tempC: number): number {
  return tempC + 273.15
}

export function evToJoules(ev: number): number {
  return ev * ELECTRON_CHARGE_C
}

export function joulesToEv(joules: number): number {
  return joules / ELECTRON_CHARGE_C
}

/**
 * Computes the pre-exponential model constant R0 such that
 * R(T_ref) = R_ref for the intrinsic law R(T) = R0 * exp[Eg / (2 kB T)].
 */
export function computeR0FromReference(
  rRefOhm: number,
  energyGapEv: number,
  tRefK: number = REFERENCE_TEMP_K,
): number {
  if (rRefOhm <= 0 || energyGapEv <= 0 || tRefK <= 0) {
    throw new Error('Reference resistance, energy gap, and temperature must be positive.')
  }
  const exponent = energyGapEv / (2 * KB_EV_PER_K * tRefK)
  return rRefOhm * Math.exp(-exponent)
}

/**
 * Idealized intrinsic semiconductor resistance model:
 *   R(T) = R0 * exp[Eg / (2 kB T)]
 * where Eg is in eV (converted internally to J with exact SI constants)
 * and T is absolute temperature in Kelvin.
 */
export function computeIntrinsicResistanceOhm(
  tempK: number,
  rRefOhm: number,
  energyGapEv: number,
  tRefK: number = REFERENCE_TEMP_K,
): number {
  if (!Number.isFinite(tempK) || tempK <= 0) {
    throw new Error('Absolute temperature T must be strictly greater than 0 K.')
  }
  if (!Number.isFinite(rRefOhm) || rRefOhm <= 0) {
    throw new Error('Reference resistance must be positive.')
  }
  if (!Number.isFinite(energyGapEv) || energyGapEv <= 0) {
    throw new Error('Energy gap Eg must be positive.')
  }
  const energyGapJ = evToJoules(energyGapEv)
  const deltaExponent = (energyGapJ / (2 * BOLTZMANN_K_J_PER_K)) * (1 / tempK - 1 / tRefK)
  return rRefOhm * Math.exp(deltaExponent)
}

export function solveEnergyGap(params: {
  temperatureC: number
  rRefOhm: number
  energyGapEv: number
  biasVoltageV?: number
}): EnergyGapSolution {
  const {
    temperatureC,
    rRefOhm,
    energyGapEv,
    biasVoltageV = CHAMBER_SPEC.defaultBiasV,
  } = params

  const quantizedTempC = quantizeToResolution(
    temperatureC,
    CHAMBER_SPEC.thermometerResolutionC,
  )
  const temperatureK = celsiusToKelvin(quantizedTempC)
  const energyGapJ = evToJoules(energyGapEv)
  const r0ConstantOhm = computeR0FromReference(rRefOhm, energyGapEv, REFERENCE_TEMP_K)

  const resistanceExactOhm = computeIntrinsicResistanceOhm(
    temperatureK,
    rRefOhm,
    energyGapEv,
    REFERENCE_TEMP_K,
  )
  const currentExactMA = (biasVoltageV / resistanceExactOhm) * 1000

  const voltmeterReadingV = quantizeToResolution(
    biasVoltageV,
    CHAMBER_SPEC.voltmeterResolutionV,
  )
  const ammeterReadingMA = Math.max(
    CHAMBER_SPEC.ammeterResolutionMA,
    quantizeToResolution(currentExactMA, CHAMBER_SPEC.ammeterResolutionMA),
  )
  // Self-consistent ohm's law reading from displayed digital meters
  const resistanceMeasuredOhm = Number(
    (voltmeterReadingV / (ammeterReadingMA * 1e-3)).toFixed(1),
  )

  const relativeCarrierDensity = Math.exp(
    -(energyGapJ / (2 * BOLTZMANN_K_J_PER_K)) * (1 / temperatureK - 1 / REFERENCE_TEMP_K),
  )

  return {
    temperatureC: quantizedTempC,
    temperatureK,
    invTempK: 1 / temperatureK,
    energyGapEv,
    energyGapJ,
    rRefOhm,
    r0ConstantOhm,
    biasVoltageV: voltmeterReadingV,
    resistanceExactOhm,
    currentExactMA,
    voltmeterReadingV,
    ammeterReadingMA,
    resistanceMeasuredOhm,
    lnResistance: Math.log(resistanceMeasuredOhm),
    relativeCarrierDensity,
    relativeConductivity: relativeCarrierDensity,
  }
}

export function generateEnergyGapCurve(
  rRefOhm: number,
  energyGapEv: number,
  samples = 80,
): EnergyGapCurvePoint[] {
  const points: EnergyGapCurvePoint[] = []
  const minT = CHAMBER_SPEC.minTempC
  const maxT = CHAMBER_SPEC.maxTempC
  for (let i = 0; i <= samples; i++) {
    const tempC = minT + ((maxT - minT) * i) / samples
    const tempK = celsiusToKelvin(tempC)
    const rOhm = computeIntrinsicResistanceOhm(tempK, rRefOhm, energyGapEv, REFERENCE_TEMP_K)
    points.push({
      tempC,
      tempK,
      invT: 1 / tempK,
      rOhm,
      lnR: Math.log(rOhm),
    })
  }
  return points
}
