import { quantizeToResolution } from '../../../core/utils/format'
import {
  METER_SPECS,
  REFERENCE_TEMP_K,
  THERMAL_VOLTAGE_PER_K,
  type BiasMode,
  type DiodeParameters,
} from './diodePresets'

export interface DiodeCircuitInput {
  diode: DiodeParameters
  bias: BiasMode
  /** Non-negative magnitude of the DC benchtop power supply (in V) */
  supplyMagnitudeV: number
  /** External series current-limiting resistance (in Ω) */
  seriesResistanceOhm: number
  /** Junction temperature (in °C) */
  temperatureC: number
}

export interface DiodeCircuitSolution {
  bias: BiasMode
  supplyMagnitudeV: number
  /** Signed supply voltage applied to anode relative to cathode (in V) */
  appliedVoltageV: number
  seriesResistanceOhm: number
  temperatureC: number
  temperatureK: number
  thermalVoltageV: number
  saturationCurrentA: number

  /** Exact intrinsic junction voltage across ideal Shockley diode (in V) */
  junctionVoltageV: number
  /** Exact terminal voltage across physical diode package (in V) */
  diodeVoltageExactV: number
  /** Exact series loop current (positive in forward bias, negative in reverse bias) (in A) */
  currentExactA: number
  /** Exact resistor voltage drop Vs - Vd (in V) */
  resistorVoltageExactV: number
  /** Exact diode power dissipation |Vd * Id| (in W) */
  powerExactW: number
  /** Exact local dynamic (AC) differential resistance dVd/dId (in Ω) */
  dynamicResistanceExactOhm: number

  /** Quantized meter display readings (no random noise) */
  voltmeterReadingV: number
  /** Signed display current in mA (forward) or µA (reverse), quantized to meter least count */
  ammeterReadingDisplay: number
  ammeterUnit: 'mA' | 'µA'
  /** Exact display current in mA (for plotting/export precision) */
  currentMaExact: number
  /** Exact display current in µA (for reverse bias precision) */
  currentUaExact: number

  /** True if current exceeds nominal forward 20 mA range (indicates auto-ranging to 200 mA) */
  ammeterAutoRanged: boolean
  /** True if diode power dissipation exceeds datasheet continuous rating */
  powerWarning: boolean
  /** True if solver converged cleanly */
  converged: boolean
  iterations: number
}

export interface ObservationPoint {
  id: string
  timestamp: number
  bias: BiasMode
  diodeId: DiodeParameters['id']
  diodeSymbol: DiodeParameters['symbol']
  supplyMagnitudeV: number
  seriesResistanceOhm: number
  temperatureC: number
  diodeVoltageV: number
  /** Current in mA for forward bias, µA for reverse bias (quantized to meter resolution) */
  currentDisplay: number
  currentUnit: 'mA' | 'µA'
  /** Exact underlying values in SI units for accurate regression/analysis */
  diodeVoltageExactV: number
  currentExactA: number
}

export function celsiusToKelvin(tempC: number): number {
  return tempC + 273.15
}

export function computeThermalVoltageV(temperatureK: number): number {
  return THERMAL_VOLTAGE_PER_K * temperatureK
}

/**
 * Temperature scaling of reverse saturation current Is(T):
 * Is(T) = Is0 * (T/T0)^(3/η) * exp[-(Eg / (η * kB/q)) * (1/T - 1/T0)]
 * Reduces identically to Is0 at T = T0 = 298.15 K.
 */
export function computeSaturationCurrentA(diode: DiodeParameters, temperatureK: number): number {
  const ratio = temperatureK / REFERENCE_TEMP_K
  const n = diode.idealityFactor
  const preFactor = Math.pow(ratio, 3 / n)
  const exponent = -(diode.bandgapEv / (n * THERMAL_VOLTAGE_PER_K)) * (1 / temperatureK - 1 / REFERENCE_TEMP_K)
  return diode.is0Amps * preFactor * Math.exp(Math.max(-80, Math.min(80, exponent)))
}

/**
 * Evaluates total current through the intrinsic diode + surface leakage path
 * and its derivative dI/dVj with numerical overflow protection.
 */
export function evalIntrinsicDiode(
  vj: number,
  isA: number,
  nVt: number,
  leakageOhm: number,
): { currentA: number; conductanceS: number } {
  const rawExpArg = vj / nVt
  // Linearized extrapolation past expArg = 42 avoids IEEE-754 overflow during Newton bracketing
  const EXP_CAP = 42
  let expTerm: number
  let dExpTerm: number
  if (rawExpArg <= EXP_CAP) {
    expTerm = Math.exp(rawExpArg)
    dExpTerm = expTerm / nVt
  } else {
    const expCapVal = Math.exp(EXP_CAP)
    expTerm = expCapVal * (1 + (rawExpArg - EXP_CAP))
    dExpTerm = expCapVal / nVt
  }

  const shockleyI = isA * (expTerm - 1)
  const shockleyG = isA * dExpTerm
  const leakG = leakageOhm > 0 && Number.isFinite(leakageOhm) ? 1 / leakageOhm : 0
  const leakI = vj * leakG

  return {
    currentA: shockleyI + leakI,
    conductanceS: shockleyG + leakG,
  }
}

/**
 * Computes exact terminal diode current directly from a terminal diode voltage Vd
 * by solving Vd = Vj + I(Vj) * rb (used for smooth continuous theoretical curve plotting).
 */
export function solveDiodeCurrentAtVoltage(
  diode: DiodeParameters,
  diodeVoltageV: number,
  temperatureC = 25,
): number {
  const tempK = celsiusToKelvin(temperatureC)
  const nVt = diode.idealityFactor * computeThermalVoltageV(tempK)
  const isA = computeSaturationCurrentA(diode, tempK)

  if (diode.bulkResistanceOhm <= 0) {
    return evalIntrinsicDiode(diodeVoltageV, isA, nVt, diode.leakageResistanceOhm).currentA
  }

  // Solve g(Vj) = Vj + I(Vj) * rb - Vd = 0 using safeguarded Newton-Raphson
  const rb = diode.bulkResistanceOhm
  let low = Math.min(diodeVoltageV, 0) - Math.abs(diodeVoltageV) - 1
  let high = Math.max(diodeVoltageV, 0) + 0.5
  let vj = Math.max(low, Math.min(high, diodeVoltageV))

  for (let i = 0; i < 60; i++) {
    const { currentA, conductanceS } = evalIntrinsicDiode(vj, isA, nVt, diode.leakageResistanceOhm)
    const g = vj + currentA * rb - diodeVoltageV
    if (Math.abs(g) < 1e-13) {
      return currentA
    }
    if (g > 0) high = vj
    else low = vj
    const dg = 1 + conductanceS * rb
    const candidate = vj - g / dg
    vj = candidate > low && candidate < high ? candidate : 0.5 * (low + high)
  }

  return evalIntrinsicDiode(vj, isA, nVt, diode.leakageResistanceOhm).currentA
}

/**
 * Solves the series DC circuit (Vs, R_ext, physical diode) by KVL:
 *   f(Vj) = Vj + I(Vj) * (R_ext + r_b) - V_applied = 0
 *
 * Uses safeguarded Newton-Raphson over a guaranteed sign-changing bracket.
 * Because f'(Vj) > 1 everywhere, the root is unique and convergence is exact.
 */
export function solveDiodeCircuit(input: DiodeCircuitInput): DiodeCircuitSolution {
  const { diode, bias, seriesResistanceOhm, temperatureC } = input
  const supplyMagnitudeV = Math.max(0, input.supplyMagnitudeV)
  const appliedVoltageV = bias === 'forward' ? supplyMagnitudeV : -supplyMagnitudeV
  const totalSeriesR = Math.max(0.1, seriesResistanceOhm + diode.bulkResistanceOhm)

  const temperatureK = celsiusToKelvin(temperatureC)
  const thermalVoltageV = computeThermalVoltageV(temperatureK)
  const nVt = diode.idealityFactor * thermalVoltageV
  const saturationCurrentA = computeSaturationCurrentA(diode, temperatureK)

  const evalResidual = (vj: number) => {
    const { currentA, conductanceS } = evalIntrinsicDiode(
      vj,
      saturationCurrentA,
      nVt,
      diode.leakageResistanceOhm,
    )
    const f = vj + currentA * totalSeriesR - appliedVoltageV
    const df = 1 + conductanceS * totalSeriesR
    return { f, df, currentA, conductanceS }
  }

  // Establish a guaranteed bracket [low, high] with f(low) <= 0 <= f(high)
  let low: number
  let high: number
  if (appliedVoltageV >= 0) {
    low = -0.1
    high = Math.max(appliedVoltageV + 0.1, 0.5)
  } else {
    low = appliedVoltageV - 0.5
    high = 0.1
  }

  while (evalResidual(low).f > 0) low -= Math.max(1, Math.abs(low))
  while (evalResidual(high).f < 0) high += Math.max(1, Math.abs(high))

  // Smart initial guess
  let vj =
    appliedVoltageV >= 0
      ? Math.min(appliedVoltageV, diode.nominalKneeVolts)
      : Math.max(low + 1e-6, appliedVoltageV)
  if (vj <= low || vj >= high) vj = 0.5 * (low + high)

  let converged = false
  let iterations = 0
  let currentExactA = 0
  let intrinsicConductanceS = 1e-12

  for (let i = 1; i <= 80; i++) {
    iterations = i
    const res = evalResidual(vj)
    currentExactA = res.currentA
    intrinsicConductanceS = res.conductanceS

    if (Math.abs(res.f) < 1e-12 || Math.abs(high - low) < 1e-13) {
      converged = true
      break
    }

    if (res.f > 0) {
      high = vj
    } else {
      low = vj
    }

    const newtonNext = vj - res.f / res.df
    if (newtonNext > low && newtonNext < high) {
      vj = newtonNext
    } else {
      vj = 0.5 * (low + high)
    }
  }

  const diodeVoltageExactV = vj + currentExactA * diode.bulkResistanceOhm
  const resistorVoltageExactV = appliedVoltageV - diodeVoltageExactV
  const powerExactW = Math.abs(diodeVoltageExactV * currentExactA)
  const dynamicResistanceExactOhm = 1 / Math.max(intrinsicConductanceS, 1e-15) + diode.bulkResistanceOhm

  const currentMaExact = currentExactA * 1e3
  const currentUaExact = currentExactA * 1e6

  const spec = METER_SPECS[bias]
  const voltmeterReadingV = quantizeToResolution(diodeVoltageExactV, spec.voltmeterResolutionV)

  const rawDisplayCurrent = bias === 'forward' ? currentMaExact : currentUaExact
  const ammeterAutoRanged = bias === 'forward' && Math.abs(currentMaExact) > spec.ammeterMaxDisplay
  const effectiveCurrentRes = ammeterAutoRanged ? 0.1 : spec.ammeterResolutionDisplay
  const ammeterReadingDisplay = quantizeToResolution(rawDisplayCurrent, effectiveCurrentRes)

  return {
    bias,
    supplyMagnitudeV,
    appliedVoltageV,
    seriesResistanceOhm,
    temperatureC,
    temperatureK,
    thermalVoltageV,
    saturationCurrentA,
    junctionVoltageV: vj,
    diodeVoltageExactV,
    currentExactA,
    resistorVoltageExactV,
    powerExactW,
    dynamicResistanceExactOhm,
    voltmeterReadingV,
    ammeterReadingDisplay,
    ammeterUnit: spec.ammeterUnit,
    currentMaExact,
    currentUaExact,
    ammeterAutoRanged,
    powerWarning: powerExactW * 1e3 > diode.maxPowerMw,
    converged,
    iterations,
  }
}

/**
 * Generates deterministic theoretical curve points across the relevant bias range
 * for crisp scientific graph plotting.
 */
export function generateTheoreticalCurve(
  diode: DiodeParameters,
  bias: BiasMode,
  temperatureC: number,
  maxVoltageMagnitude: number,
  samples = 180,
): { v: number; iDisplay: number; iAmps: number }[] {
  const points: { v: number; iDisplay: number; iAmps: number }[] = []
  for (let k = 0; k <= samples; k++) {
    const frac = k / samples
    const v = bias === 'forward' ? frac * maxVoltageMagnitude : -frac * maxVoltageMagnitude
    const iAmps = solveDiodeCurrentAtVoltage(diode, v, temperatureC)
    const iDisplay = bias === 'forward' ? iAmps * 1e3 : iAmps * 1e6
    points.push({ v, iDisplay, iAmps })
  }
  return points
}
