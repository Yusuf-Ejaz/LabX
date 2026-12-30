import { quantizeToResolution } from '../../../core/utils/format'
import { REFERENCE_TEMP_K, WATER_BATH_SPEC } from './thermistorPresets'

export type ObservationSource = 'simulated' | 'user'
export type ThermalPhase = 'heating' | 'cooling'

export interface ThermistorParams {
  /** Temperature in degrees Celsius (°C) */
  temperatureC: number
  /** Reference resistance R0 at T0 (Ω) */
  r0Ohm: number
  /** Material constant beta (K) */
  betaKelvin: number
  /** Reference temperature T0 (K), defaults to 298.15 K (25 °C) */
  t0Kelvin?: number
}

export interface ThermistorSolution {
  temperatureC: number
  temperatureK: number
  invTempK: number
  r0Ohm: number
  t0Kelvin: number
  betaKelvin: number
  /** Exact resistance R(T) from Steinhart-Beta equation (Ω) */
  resistanceExactOhm: number
  /** Quantized digital ohmmeter reading (1 Ω resolution) */
  resistanceReadingOhm: number
  /** Natural logarithm ln(R in Ω) */
  lnResistance: number
  /** Instantaneous temperature coefficient alpha = -beta / T^2 (K^-1) */
  alphaPerK: number
  /** Instantaneous temperature coefficient expressed as % per °C */
  alphaPctPerC: number
  /** Exact differential dR/dT (Ω/K, negative for NTC) */
  dRdTOhmPerK: number
}

export interface ThermistorObservation {
  id: string
  timestamp: number
  source: ObservationSource
  phase: ThermalPhase
  temperatureC: number
  resistanceOhm: number
  r0Ohm: number
  betaKelvin: number
  note?: string
}

export function celsiusToKelvin(tempC: number): number {
  return tempC + 273.15
}

/**
 * Evaluates the Steinhart-Beta equation for an NTC thermistor:
 *   R(T) = R0 * exp[ beta * (1/T - 1/T0) ]
 * Strictly guards against T <= 0 K.
 */
export function computeThermistorResistanceOhm(
  temperatureK: number,
  r0Ohm: number,
  betaKelvin: number,
  t0Kelvin = REFERENCE_TEMP_K,
): number {
  if (!Number.isFinite(temperatureK) || temperatureK <= 0 || t0Kelvin <= 0 || r0Ohm <= 0) {
    return NaN
  }
  const exponent = betaKelvin * (1 / temperatureK - 1 / t0Kelvin)
  return r0Ohm * Math.exp(Math.max(-40, Math.min(40, exponent)))
}

/**
 * Computes instantaneous temperature coefficient of resistance for an NTC thermistor:
 *   alpha = (1/R)(dR/dT) = -beta / T^2 (in K^-1, strictly negative)
 */
export function computeTemperatureCoefficientPerK(temperatureK: number, betaKelvin: number): number {
  if (!Number.isFinite(temperatureK) || temperatureK <= 0) return NaN
  return -betaKelvin / (temperatureK * temperatureK)
}

export function solveThermistor(params: ThermistorParams): ThermistorSolution {
  const t0Kelvin = params.t0Kelvin ?? REFERENCE_TEMP_K
  const temperatureC = quantizeToResolution(
    Math.max(WATER_BATH_SPEC.minTempC, Math.min(WATER_BATH_SPEC.maxTempC, params.temperatureC)),
    WATER_BATH_SPEC.thermometerResolutionC,
  )
  const temperatureK = celsiusToKelvin(temperatureC)
  const invTempK = 1 / temperatureK

  const r0Ohm = Math.max(10, params.r0Ohm)
  const betaKelvin = Math.max(500, params.betaKelvin)

  const resistanceExactOhm = computeThermistorResistanceOhm(
    temperatureK,
    r0Ohm,
    betaKelvin,
    t0Kelvin,
  )
  const resistanceReadingOhm = quantizeToResolution(
    resistanceExactOhm,
    WATER_BATH_SPEC.ohmmeterResolutionOhm,
  )
  const lnResistance = Math.log(Math.max(1e-9, resistanceExactOhm))

  const alphaPerK = computeTemperatureCoefficientPerK(temperatureK, betaKelvin)
  const alphaPctPerC = alphaPerK * 100
  const dRdTOhmPerK = alphaPerK * resistanceExactOhm

  return {
    temperatureC,
    temperatureK,
    invTempK,
    r0Ohm,
    t0Kelvin,
    betaKelvin,
    resistanceExactOhm,
    resistanceReadingOhm,
    lnResistance,
    alphaPerK,
    alphaPctPerC,
    dRdTOhmPerK,
  }
}

/**
 * Generates smooth theoretical R(T) curve points over the safe water-bath range (25..85 °C).
 */
export function generateThermistorCurve(
  r0Ohm: number,
  betaKelvin: number,
  t0Kelvin = REFERENCE_TEMP_K,
  samples = 80,
): { tempC: number; tempK: number; invT: number; rOhm: number; lnR: number }[] {
  const minT = WATER_BATH_SPEC.minTempC
  const maxT = WATER_BATH_SPEC.maxTempC
  const pts: { tempC: number; tempK: number; invT: number; rOhm: number; lnR: number }[] = []
  for (let i = 0; i <= samples; i++) {
    const tempC = minT + ((maxT - minT) * i) / samples
    const tempK = celsiusToKelvin(tempC)
    const rOhm = computeThermistorResistanceOhm(tempK, r0Ohm, betaKelvin, t0Kelvin)
    pts.push({
      tempC,
      tempK,
      invT: 1 / tempK,
      rOhm,
      lnR: Math.log(rOhm),
    })
  }
  return pts
}
