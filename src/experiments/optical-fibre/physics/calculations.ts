import { RULER_SPEC } from './fibrePresets'
import {
  computeAcceptanceAngleFromScreenDeg,
  computeNaFromScreen,
  radToDeg,
  type FibreObservation,
  type ObservationSource,
} from './fibreModel'

export interface ComputedFibreRow {
  id: string
  source: ObservationSource
  distanceMm: number
  spotDiameterMm: number
  na: number
  naUncertainty: number
  acceptanceAngleDeg: number
  angleUncertaintyDeg: number
  ratioDover2L: number
  coreIndex: number
  claddingIndex: number
  note?: string
}

export interface FibreRegressionResult {
  /** Slope m = dD/dL = 2 * tan(theta_a) (dimensionless) */
  slope: number
  slopeStdError: number | null
  interceptMm: number
  rSquared: number
  pointCount: number
  /** NA derived from least-squares slope: m / sqrt(m^2 + 4) */
  naFromSlope: number
  /** Acceptance angle derived from least-squares slope (degrees) */
  acceptanceAngleDeg: number
  /** Combined uncertainty in NA from slope SE and ruler least count */
  combinedNaUncertainty: number
  /** Uncertainty in acceptance angle (degrees) */
  angleUncertaintyDeg: number
  /** Percent difference vs theoretical sqrt(n1^2 - n2^2) (%) */
  percentErrorVsTheory: number | null
}

export interface FibreAnalysisSummary {
  rows: ComputedFibreRow[]
  simulatedCount: number
  userCount: number
  meanNa: number | null
  meanAcceptanceAngleDeg: number | null
  stdDevNa: number | null
  meanNaUncertainty: number | null
  regression: FibreRegressionResult | null
  expectedSlope: number
}

/**
 * Propagates ruler uncertainties (delta L, delta D) through NA = D / sqrt(D^2 + 4 L^2).
 */
export function computeScreenNaUncertainty(distanceMm: number, spotDiameterMm: number): {
  naUncertainty: number
  angleUncertaintyDeg: number
} {
  if (distanceMm <= 0 || spotDiameterMm <= 0) {
    return { naUncertainty: 0, angleUncertaintyDeg: 0 }
  }
  const s = spotDiameterMm * spotDiameterMm + 4 * distanceMm * distanceMm
  const denom = Math.pow(s, 1.5)
  const dNa_dD = (4 * distanceMm * distanceMm) / denom
  const dNa_dL = (-4 * spotDiameterMm * distanceMm) / denom

  const uD = RULER_SPEC.diameterUncertaintyMm
  const uL = RULER_SPEC.distanceUncertaintyMm
  const naUncertainty = Math.hypot(dNa_dD * uD, dNa_dL * uL)

  const na = spotDiameterMm / Math.sqrt(s)
  const cosTheta = Math.sqrt(Math.max(1e-6, 1 - na * na))
  const angleUncertaintyDeg = radToDeg(naUncertainty / cosTheta)

  return { naUncertainty, angleUncertaintyDeg }
}

export function computeFibreRow(obs: FibreObservation): ComputedFibreRow {
  const na = computeNaFromScreen(obs.distanceMm, obs.spotDiameterMm)
  const acceptanceAngleDeg = computeAcceptanceAngleFromScreenDeg(obs.distanceMm, obs.spotDiameterMm)
  const { naUncertainty, angleUncertaintyDeg } = computeScreenNaUncertainty(
    obs.distanceMm,
    obs.spotDiameterMm,
  )
  return {
    id: obs.id,
    source: obs.source,
    distanceMm: obs.distanceMm,
    spotDiameterMm: obs.spotDiameterMm,
    na,
    naUncertainty,
    acceptanceAngleDeg,
    angleUncertaintyDeg,
    ratioDover2L: obs.distanceMm > 0 ? obs.spotDiameterMm / (2 * obs.distanceMm) : 0,
    coreIndex: obs.coreIndex,
    claddingIndex: obs.claddingIndex,
    note: obs.note,
  }
}

export function computeFibreAnalysis(
  observations: FibreObservation[],
  theoreticalNa: number,
): FibreAnalysisSummary {
  const rows = observations
    .map(computeFibreRow)
    .sort((a, b) => a.distanceMm - b.distanceMm)

  const simulatedCount = rows.filter((r) => r.source === 'simulated').length
  const userCount = rows.filter((r) => r.source === 'user').length

  const expectedSlope =
    theoreticalNa < 0.9999
      ? (2 * theoreticalNa) / Math.sqrt(1 - theoreticalNa * theoreticalNa)
      : 0

  let meanNa: number | null = null
  let meanAcceptanceAngleDeg: number | null = null
  let stdDevNa: number | null = null
  let meanNaUncertainty: number | null = null

  if (rows.length > 0) {
    meanNa = rows.reduce((s, r) => s + r.na, 0) / rows.length
    meanAcceptanceAngleDeg = rows.reduce((s, r) => s + r.acceptanceAngleDeg, 0) / rows.length
    meanNaUncertainty =
      Math.sqrt(rows.reduce((s, r) => s + r.naUncertainty * r.naUncertainty, 0)) / rows.length
    if (rows.length >= 2) {
      const variance =
        rows.reduce((s, r) => s + (r.na - meanNa!) ** 2, 0) / (rows.length - 1)
      stdDevNa = Math.sqrt(variance)
    }
  }

  let regression: FibreRegressionResult | null = null
  const distinctL = new Set(rows.map((r) => r.distanceMm))
  if (rows.length >= 2 && distinctL.size >= 2) {
    const n = rows.length
    const xs = rows.map((r) => r.distanceMm)
    const ys = rows.map((r) => r.spotDiameterMm)
    const meanX = xs.reduce((a, b) => a + b, 0) / n
    const meanY = ys.reduce((a, b) => a + b, 0) / n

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

    if (sxx > 1e-12 && sxy > 0) {
      const slope = sxy / sxx
      const intercept = meanY - slope * meanX

      let ssRes = 0
      for (let i = 0; i < n; i++) {
        const resid = ys[i] - (slope * xs[i] + intercept)
        ssRes += resid * resid
      }

      const rSquared = syy > 1e-12 ? Math.max(0, 1 - ssRes / syy) : 1
      const slopeStdError = n >= 3 ? Math.sqrt(ssRes / ((n - 2) * sxx)) : null

      // D = (2 tan theta_a) * L  =>  NA = m / sqrt(m^2 + 4)
      const denom = Math.sqrt(slope * slope + 4)
      const naFromSlope = slope / denom
      const acceptanceAngleDeg = radToDeg(Math.atan(slope / 2))

      // d(NA)/dm = 4 / (m^2 + 4)^(3/2)
      const dNa_dm = 4 / Math.pow(slope * slope + 4, 1.5)
      const statNaUnc = slopeStdError !== null ? dNa_dm * slopeStdError : 0
      const instNaUnc =
        (dNa_dm * RULER_SPEC.diameterUncertaintyMm) / Math.sqrt(sxx)
      const combinedNaUncertainty = Math.hypot(statNaUnc, instNaUnc)

      const cosTheta = Math.sqrt(Math.max(1e-6, 1 - naFromSlope * naFromSlope))
      const angleUncertaintyDeg = radToDeg(combinedNaUncertainty / cosTheta)
      const percentErrorVsTheory =
        theoreticalNa > 0 ? ((naFromSlope - theoreticalNa) / theoreticalNa) * 100 : null

      regression = {
        slope,
        slopeStdError,
        interceptMm: intercept,
        rSquared,
        pointCount: n,
        naFromSlope,
        acceptanceAngleDeg,
        combinedNaUncertainty,
        angleUncertaintyDeg,
        percentErrorVsTheory,
      }
    }
  }

  return {
    rows,
    simulatedCount,
    userCount,
    meanNa,
    meanAcceptanceAngleDeg,
    stdDevNa,
    meanNaUncertainty,
    regression,
    expectedSlope,
  }
}
