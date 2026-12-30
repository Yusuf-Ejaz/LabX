import { MICROSCOPE_SPEC } from './opticsPresets'
import { nmToMm, type RingObservation } from './ringsModel'

export interface ComputedRingRow {
  id: string
  order: number
  leftScaleMm: number
  rightScaleMm: number
  wavelengthNm: number
  diameterMm: number
  diameterUncertaintyMm: number
  diameterSqMm2: number
  diameterSqUncertaintyMm2: number
  /** Single-ring estimate R_n = D_n^2 / (4 n lambda) in cm (null for n = 0) */
  singleRingRadiusCm: number | null
  note?: string
}

export interface RingPairEstimate {
  n1: number
  n2: number
  p: number
  diffSqMm2: number
  radiusCm: number
  uncertaintyCm: number
}

export interface RingsRegressionResult {
  slopeMm2PerRing: number
  slopeStdErrorMm2PerRing: number | null
  interceptMm2: number
  interceptStdErrorMm2: number | null
  rSquared: number
  pointCount: number
  /** Derived radius of curvature R = slope / (4 * lambda) in cm and m */
  radiusCm: number
  radiusM: number
  /** Statistical uncertainty from least-squares slope SE (cm), null when N < 3 */
  statisticalUncertaintyCm: number | null
  /** Propagated instrument uncertainty from microscope least count (cm) */
  instrumentUncertaintyCm: number
  /** Combined uncertainty sqrt(stat^2 + inst^2) (cm) */
  combinedUncertaintyCm: number
  /** Relative uncertainty (%) */
  relativeUncertaintyPct: number
  /** Percentage difference against the active nominal lens R (%) */
  percentErrorVsNominal: number | null
}

export interface RingsAnalysisSummary {
  rows: ComputedRingRow[]
  regression: RingsRegressionResult | null
  pairEstimates: RingPairEstimate[]
  meanPairRadiusCm: number | null
  meanSingleRadiusCm: number | null
  expectedSlopeMm2PerRing: number
}

export function computeRingRow(obs: RingObservation): ComputedRingRow {
  const diameterMm = Math.abs(obs.rightScaleMm - obs.leftScaleMm)
  // Quadrature propagation of left and right vernier reading uncertainties (each ±LC)
  const dUncMm = Math.SQRT2 * MICROSCOPE_SPEC.readingUncertaintyMm
  const diameterSqMm2 = diameterMm * diameterMm
  const dSqUncMm2 = 2 * diameterMm * dUncMm
  const lambdaMm = nmToMm(obs.wavelengthNm)
  const singleRingRadiusCm =
    obs.order > 0 && lambdaMm > 0 ? diameterSqMm2 / (4 * obs.order * lambdaMm * 10) : null

  return {
    id: obs.id,
    order: obs.order,
    leftScaleMm: obs.leftScaleMm,
    rightScaleMm: obs.rightScaleMm,
    wavelengthNm: obs.wavelengthNm,
    diameterMm,
    diameterUncertaintyMm: dUncMm,
    diameterSqMm2,
    diameterSqUncertaintyMm2: dSqUncMm2,
    singleRingRadiusCm,
    note: obs.note,
  }
}

/**
 * Ordinary least-squares regression of D_n^2 (mm^2) against dark ring order n.
 * From D_n^2 = 4 * n * lambda * R, the slope m = 4 * lambda * R (mm^2/ring),
 * yielding R (mm) = m / (4 * lambda_mm) and R (cm) = R (mm) / 10.
 */
export function computeNewtonsRingsAnalysis(
  observations: RingObservation[],
  activeWavelengthNm: number,
  nominalRadiusCm: number,
): RingsAnalysisSummary {
  const rows = observations
    .map(computeRingRow)
    .sort((a, b) => a.order - b.order)

  const lambdaMm = nmToMm(activeWavelengthNm)
  const expectedSlopeMm2PerRing = 4 * lambdaMm * (nominalRadiusCm * 10)

  // Single-ring mean (excluding n = 0)
  const singleValues = rows
    .map((r) => r.singleRingRadiusCm)
    .filter((v): v is number => v !== null && Number.isFinite(v))
  const meanSingleRadiusCm =
    singleValues.length > 0
      ? singleValues.reduce((sum, v) => sum + v, 0) / singleValues.length
      : null

  // Consecutive or half-split difference-method ring pairs: R = (D_{n+p}^2 - D_n^2) / (4 p lambda)
  const pairEstimates: RingPairEstimate[] = []
  if (rows.length >= 2) {
    const half = Math.floor(rows.length / 2)
    for (let i = 0; i < half; i++) {
      const low = rows[i]
      const high = rows[i + half]
      const p = high.order - low.order
      if (p <= 0) continue
      const diffSq = high.diameterSqMm2 - low.diameterSqMm2
      const lam = nmToMm(high.wavelengthNm)
      if (lam <= 0) continue
      const rCm = diffSq / (4 * p * lam * 10)
      const diffUnc = Math.hypot(high.diameterSqUncertaintyMm2, low.diameterSqUncertaintyMm2)
      const uncCm = diffUnc / (4 * p * lam * 10)
      pairEstimates.push({
        n1: low.order,
        n2: high.order,
        p,
        diffSqMm2: diffSq,
        radiusCm: rCm,
        uncertaintyCm: uncCm,
      })
    }
  }
  const meanPairRadiusCm =
    pairEstimates.length > 0
      ? pairEstimates.reduce((sum, p) => sum + p.radiusCm, 0) / pairEstimates.length
      : null

  // Least-squares fit of D_n^2 vs n
  let regression: RingsRegressionResult | null = null
  const uniqueOrders = new Set(rows.map((r) => r.order))
  if (rows.length >= 2 && uniqueOrders.size >= 2 && lambdaMm > 0) {
    const n = rows.length
    const xs = rows.map((r) => r.order)
    const ys = rows.map((r) => r.diameterSqMm2)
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

    if (sxx > 1e-12) {
      const slope = sxy / sxx
      const intercept = meanY - slope * meanX

      let ssRes = 0
      for (let i = 0; i < n; i++) {
        const resid = ys[i] - (slope * xs[i] + intercept)
        ssRes += resid * resid
      }

      const rSquared = syy > 1e-12 ? Math.max(0, 1 - ssRes / syy) : 1
      const slopeStdError = n >= 3 ? Math.sqrt(ssRes / ((n - 2) * sxx)) : null
      const interceptStdError =
        n >= 3 ? Math.sqrt((ssRes / (n - 2)) * (1 / n + (meanX * meanX) / sxx)) : null

      // Convert slope (mm^2/ring) -> R (cm) using R_mm = slope / (4 * lambda_mm), R_cm = R_mm / 10
      const divisor = 4 * lambdaMm * 10
      const radiusCm = slope / divisor
      const radiusM = radiusCm / 100

      // Propagated instrument uncertainty on OLS slope: var(m) = sum((xi - meanX)^2 * sigma_yi^2) / sxx^2
      let weightedVarSum = 0
      for (let i = 0; i < n; i++) {
        const dx = xs[i] - meanX
        const sigmaY = rows[i].diameterSqUncertaintyMm2
        weightedVarSum += dx * dx * sigmaY * sigmaY
      }
      const slopeInstUnc = Math.sqrt(weightedVarSum) / sxx
      const instrumentUncertaintyCm = slopeInstUnc / divisor
      const statisticalUncertaintyCm = slopeStdError !== null ? slopeStdError / divisor : null

      const combinedUncertaintyCm =
        statisticalUncertaintyCm !== null
          ? Math.hypot(statisticalUncertaintyCm, instrumentUncertaintyCm)
          : instrumentUncertaintyCm

      const relativeUncertaintyPct =
        Math.abs(radiusCm) > 1e-9 ? (combinedUncertaintyCm / Math.abs(radiusCm)) * 100 : 0

      const percentErrorVsNominal =
        nominalRadiusCm > 0 ? ((radiusCm - nominalRadiusCm) / nominalRadiusCm) * 100 : null

      regression = {
        slopeMm2PerRing: slope,
        slopeStdErrorMm2PerRing: slopeStdError,
        interceptMm2: intercept,
        interceptStdErrorMm2: interceptStdError,
        rSquared,
        pointCount: n,
        radiusCm,
        radiusM,
        statisticalUncertaintyCm,
        instrumentUncertaintyCm,
        combinedUncertaintyCm,
        relativeUncertaintyPct,
        percentErrorVsNominal,
      }
    }
  }

  return {
    rows,
    regression,
    pairEstimates,
    meanPairRadiusCm,
    meanSingleRadiusCm,
    expectedSlopeMm2PerRing,
  }
}
