import { celsiusToKelvin, computeThermalVoltageV, type ObservationPoint } from './diodeModel'
import type { DiodeParameters } from './diodePresets'

export interface IdealityRegressionResult {
  slope: number
  intercept: number
  idealityFactor: number
  estimatedIsA: number
  rSquared: number
  pointCount: number
  meanTempK: number
}

export interface KneeVoltageEstimate {
  /** Extrapolated V-axis intercept of tangent on the linear forward turn-on region (in V) */
  kneeVoltageV: number
  /** Tangent slope dI/dV in mA/V */
  slopeMaPerV: number
  /** Tangent line reference points in (V, mA) for chart overlay */
  linePoints: { v: number; iMa: number }[]
  dynamicResistanceOhm: number
  source: 'recorded' | 'model'
}

export interface DiodeAnalysisSummary {
  staticForwardResistanceOhm: number | null
  dynamicForwardResistanceOhm: number | null
  staticReverseResistanceMOhm: number | null
  kneeEstimate: KneeVoltageEstimate | null
  regression: IdealityRegressionResult | null
  averageReverseLeakageUa: number | null
}

/**
 * Ordinary least-squares regression on ln(I) vs Vj (where Vj = Vd - I*rb)
 * over the valid forward exponential region (0.05 mA <= I <= 30 mA).
 */
export function fitIdealityFactor(
  observations: ObservationPoint[],
  diode: DiodeParameters,
): IdealityRegressionResult | null {
  const valid = observations.filter(
    (p) =>
      p.bias === 'forward' &&
      p.diodeId === diode.id &&
      p.currentExactA >= 5e-5 &&
      p.currentExactA <= 0.03 &&
      p.diodeVoltageExactV > 0,
  )

  if (valid.length < 2) return null

  const xs = valid.map((p) => p.diodeVoltageExactV - p.currentExactA * diode.bulkResistanceOhm)
  const ys = valid.map((p) => Math.log(p.currentExactA))
  const n = valid.length

  const meanX = xs.reduce((a, b) => a + b, 0) / n
  const meanY = ys.reduce((a, b) => a + b, 0) / n
  const meanTempK =
    valid.reduce((sum, p) => sum + celsiusToKelvin(p.temperatureC), 0) / n

  let sxx = 0
  let sxy = 0
  let syy = 0
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - meanX
    const dy = ys[i] - meanY
    sxx += dx * dx
    sxy += dx * dy
    syy += dy * dy
  }

  if (sxx < 1e-12) return null

  const slope = sxy / sxx
  if (slope <= 0) return null

  const intercept = meanY - slope * meanX
  const vt = computeThermalVoltageV(meanTempK)
  const idealityFactor = 1 / (slope * vt)
  const estimatedIsA = Math.exp(intercept)

  let ssRes = 0
  for (let i = 0; i < n; i++) {
    const pred = slope * xs[i] + intercept
    ssRes += (ys[i] - pred) ** 2
  }
  const rSquared = syy > 1e-12 ? Math.max(0, 1 - ssRes / syy) : 1

  return {
    slope,
    intercept,
    idealityFactor,
    estimatedIsA,
    rSquared,
    pointCount: n,
    meanTempK,
  }
}

/**
 * Estimates knee (cut-in) voltage by fitting a straight tangent line to the steepest
 * linear conduction points in recorded forward observations (I >= 2 mA).
 */
export function estimateKneeFromObservations(
  observations: ObservationPoint[],
  diodeId: DiodeParameters['id'],
): KneeVoltageEstimate | null {
  const fwd = observations
    .filter((p) => p.bias === 'forward' && p.diodeId === diodeId && p.currentExactA * 1e3 >= 1.5)
    .sort((a, b) => a.diodeVoltageExactV - b.diodeVoltageExactV)

  if (fwd.length < 2) return null

  // Take the upper conduction subset (up to top 5 points) where I-V is quasi-linear
  const subset = fwd.slice(-Math.min(5, fwd.length))
  const n = subset.length
  const xs = subset.map((p) => p.diodeVoltageExactV)
  const ys = subset.map((p) => p.currentExactA * 1e3) // mA

  const meanX = xs.reduce((a, b) => a + b, 0) / n
  const meanY = ys.reduce((a, b) => a + b, 0) / n
  let sxx = 0
  let sxy = 0
  for (let i = 0; i < n; i++) {
    sxx += (xs[i] - meanX) ** 2
    sxy += (xs[i] - meanX) * (ys[i] - meanY)
  }

  if (sxx < 1e-9 || sxy <= 0) return null

  const slopeMaPerV = sxy / sxx
  const intercept = meanY - slopeMaPerV * meanX
  const kneeVoltageV = -intercept / slopeMaPerV
  const maxY = Math.max(...ys)
  const topV = (maxY * 1.1 - intercept) / slopeMaPerV

  return {
    kneeVoltageV,
    slopeMaPerV,
    dynamicResistanceOhm: 1000 / slopeMaPerV,
    linePoints: [
      { v: kneeVoltageV, iMa: 0 },
      { v: topV, iMa: maxY * 1.1 },
    ],
    source: 'recorded',
  }
}

export function computeAnalysisSummary(
  observations: ObservationPoint[],
  diode: DiodeParameters,
): DiodeAnalysisSummary {
  const fwd = observations
    .filter((p) => p.bias === 'forward' && p.diodeId === diode.id && p.currentExactA > 1e-5)
    .sort((a, b) => a.diodeVoltageExactV - b.diodeVoltageExactV)

  const rev = observations
    .filter((p) => p.bias === 'reverse' && p.diodeId === diode.id && Math.abs(p.diodeVoltageExactV) > 0.2)
    .sort((a, b) => Math.abs(a.diodeVoltageExactV) - Math.abs(b.diodeVoltageExactV))

  // Static forward resistance at highest recorded point (most representative operating point)
  const staticForwardResistanceOhm =
    fwd.length > 0
      ? fwd[fwd.length - 1].diodeVoltageExactV / fwd[fwd.length - 1].currentExactA
      : null

  // Dynamic forward resistance from the upper pair of forward points ΔV / ΔI
  let dynamicForwardResistanceOhm: number | null = null
  if (fwd.length >= 2) {
    const p2 = fwd[fwd.length - 1]
    const p1 = fwd[fwd.length - 2]
    const dI = p2.currentExactA - p1.currentExactA
    const dV = p2.diodeVoltageExactV - p1.diodeVoltageExactV
    if (Math.abs(dI) > 1e-7 && dV >= 0) {
      dynamicForwardResistanceOhm = dV / dI
    }
  }

  // Static reverse resistance at highest magnitude reverse point (in MΩ)
  const staticReverseResistanceMOhm =
    rev.length > 0 && Math.abs(rev[rev.length - 1].currentExactA) > 1e-12
      ? Math.abs(rev[rev.length - 1].diodeVoltageExactV / rev[rev.length - 1].currentExactA) / 1e6
      : null

  const averageReverseLeakageUa =
    rev.length > 0
      ? rev.reduce((sum, p) => sum + Math.abs(p.currentExactA * 1e6), 0) / rev.length
      : null

  return {
    staticForwardResistanceOhm,
    dynamicForwardResistanceOhm,
    staticReverseResistanceMOhm,
    kneeEstimate: estimateKneeFromObservations(observations, diode.id),
    regression: fitIdealityFactor(observations, diode),
    averageReverseLeakageUa,
  }
}
