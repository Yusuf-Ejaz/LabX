import { SCALE_SPEC } from './gratingPresets'
import {
  cmToM,
  cmToNm,
  computeGratingElementCm,
  computeSinThetaFromScreen,
  computeWavelengthCm,
  radToDeg,
  type GratingObservation,
  type ObservationSource,
} from './gratingModel'

export type RowValidationStatus = 'valid' | 'zero-order' | 'invalid'

export interface ComputedGratingRow {
  id: string
  source: ObservationSource
  order: number
  screenDistanceCm: number
  leftDisplacementCm: number
  rightDisplacementCm: number
  linesPerInch: number
  gratingElementCm: number
  meanDisplacementCm: number
  meanDisplacementUncertaintyCm: number
  sinTheta: number
  sinThetaUncertainty: number
  angleDeg: number
  wavelengthCm: number | null
  wavelengthM: number | null
  wavelengthNm: number | null
  wavelengthUncertaintyNm: number | null
  status: RowValidationStatus
  validationMessage: string | null
  note?: string
}

export interface GratingRegressionResult {
  /** Slope m = d(sin theta)/dn = lambda / g (dimensionless) */
  slope: number
  slopeStdError: number | null
  intercept: number
  rSquared: number
  pointCount: number
  /** Wavelength derived from OLS slope * g */
  wavelengthCm: number
  wavelengthM: number
  wavelengthNm: number
  combinedUncertaintyNm: number
  percentErrorVsSource: number | null
}

export interface OrderComparisonItem {
  order: number
  count: number
  meanWavelengthNm: number
  meanSinTheta: number
  meanAngleDeg: number
}

export interface GratingAnalysisSummary {
  rows: ComputedGratingRow[]
  validRows: ComputedGratingRow[]
  simulatedCount: number
  userCount: number
  invalidCount: number
  meanWavelengthCm: number | null
  meanWavelengthM: number | null
  meanWavelengthNm: number | null
  stdDevWavelengthNm: number | null
  meanUncertaintyNm: number | null
  percentErrorMeanVsSource: number | null
  orderComparison: OrderComparisonItem[]
  regression: GratingRegressionResult | null
  expectedSlope: number
}

export function computeGratingRow(obs: GratingObservation): ComputedGratingRow {
  const gratingElementCm = computeGratingElementCm(obs.linesPerInch)
  const uXSingle = SCALE_SPEC.displacementUncertaintyCm
  const uD = SCALE_SPEC.distanceUncertaintyCm
  // Uncertainty of mean of two independent side readings xL and xR
  const uXMean = uXSingle / Math.SQRT2

  if (!Number.isFinite(obs.screenDistanceCm) || obs.screenDistanceCm <= 0) {
    return {
      id: obs.id,
      source: obs.source,
      order: obs.order,
      screenDistanceCm: obs.screenDistanceCm,
      leftDisplacementCm: obs.leftDisplacementCm,
      rightDisplacementCm: obs.rightDisplacementCm,
      linesPerInch: obs.linesPerInch,
      gratingElementCm,
      meanDisplacementCm: 0,
      meanDisplacementUncertaintyCm: uXMean,
      sinTheta: 0,
      sinThetaUncertainty: 0,
      angleDeg: 0,
      wavelengthCm: null,
      wavelengthM: null,
      wavelengthNm: null,
      wavelengthUncertaintyNm: null,
      status: 'invalid',
      validationMessage: 'Screen distance D must be greater than 0 cm.',
      note: obs.note,
    }
  }

  if (!Number.isFinite(obs.linesPerInch) || obs.linesPerInch <= 0) {
    return {
      id: obs.id,
      source: obs.source,
      order: obs.order,
      screenDistanceCm: obs.screenDistanceCm,
      leftDisplacementCm: obs.leftDisplacementCm,
      rightDisplacementCm: obs.rightDisplacementCm,
      linesPerInch: obs.linesPerInch,
      gratingElementCm: 0,
      meanDisplacementCm: 0,
      meanDisplacementUncertaintyCm: uXMean,
      sinTheta: 0,
      sinThetaUncertainty: 0,
      angleDeg: 0,
      wavelengthCm: null,
      wavelengthM: null,
      wavelengthNm: null,
      wavelengthUncertaintyNm: null,
      status: 'invalid',
      validationMessage: 'Grating density N must be positive (lines/inch).',
      note: obs.note,
    }
  }

  if (obs.order < 0 || !Number.isInteger(obs.order)) {
    return {
      id: obs.id,
      source: obs.source,
      order: obs.order,
      screenDistanceCm: obs.screenDistanceCm,
      leftDisplacementCm: obs.leftDisplacementCm,
      rightDisplacementCm: obs.rightDisplacementCm,
      linesPerInch: obs.linesPerInch,
      gratingElementCm,
      meanDisplacementCm: 0,
      meanDisplacementUncertaintyCm: uXMean,
      sinTheta: 0,
      sinThetaUncertainty: 0,
      angleDeg: 0,
      wavelengthCm: null,
      wavelengthM: null,
      wavelengthNm: null,
      wavelengthUncertaintyNm: null,
      status: 'invalid',
      validationMessage: 'Diffraction order n must be a non-negative integer.',
      note: obs.note,
    }
  }

  if (obs.leftDisplacementCm < 0 || obs.rightDisplacementCm < 0) {
    return {
      id: obs.id,
      source: obs.source,
      order: obs.order,
      screenDistanceCm: obs.screenDistanceCm,
      leftDisplacementCm: obs.leftDisplacementCm,
      rightDisplacementCm: obs.rightDisplacementCm,
      linesPerInch: obs.linesPerInch,
      gratingElementCm,
      meanDisplacementCm: 0,
      meanDisplacementUncertaintyCm: uXMean,
      sinTheta: 0,
      sinThetaUncertainty: 0,
      angleDeg: 0,
      wavelengthCm: null,
      wavelengthM: null,
      wavelengthNm: null,
      wavelengthUncertaintyNm: null,
      status: 'invalid',
      validationMessage: 'Enter displacement magnitudes xL, xR ≥ 0 cm.',
      note: obs.note,
    }
  }

  const meanDisplacementCm = (Math.abs(obs.leftDisplacementCm) + Math.abs(obs.rightDisplacementCm)) / 2
  const sinTheta = computeSinThetaFromScreen(meanDisplacementCm, obs.screenDistanceCm)

  const denom = Math.pow(meanDisplacementCm * meanDisplacementCm + obs.screenDistanceCm * obs.screenDistanceCm, 1.5)
  const dSin_dx = (obs.screenDistanceCm * obs.screenDistanceCm) / denom
  const dSin_dD = (-meanDisplacementCm * obs.screenDistanceCm) / denom
  const sinThetaUncertainty = Math.hypot(dSin_dx * uXMean, dSin_dD * uD)
  const angleDeg = radToDeg(Math.asin(Math.min(1, Math.max(0, sinTheta))))

  if (obs.order === 0) {
    return {
      id: obs.id,
      source: obs.source,
      order: 0,
      screenDistanceCm: obs.screenDistanceCm,
      leftDisplacementCm: obs.leftDisplacementCm,
      rightDisplacementCm: obs.rightDisplacementCm,
      linesPerInch: obs.linesPerInch,
      gratingElementCm,
      meanDisplacementCm,
      meanDisplacementUncertaintyCm: uXMean,
      sinTheta,
      sinThetaUncertainty,
      angleDeg,
      wavelengthCm: null,
      wavelengthM: null,
      wavelengthNm: null,
      wavelengthUncertaintyNm: null,
      status: 'zero-order',
      validationMessage: 'Zero order (n = 0): central maximum; λ = g·sinθ/n is undefined.',
      note: obs.note,
    }
  }

  if (meanDisplacementCm <= 0) {
    return {
      id: obs.id,
      source: obs.source,
      order: obs.order,
      screenDistanceCm: obs.screenDistanceCm,
      leftDisplacementCm: obs.leftDisplacementCm,
      rightDisplacementCm: obs.rightDisplacementCm,
      linesPerInch: obs.linesPerInch,
      gratingElementCm,
      meanDisplacementCm: 0,
      meanDisplacementUncertaintyCm: uXMean,
      sinTheta: 0,
      sinThetaUncertainty,
      angleDeg: 0,
      wavelengthCm: null,
      wavelengthM: null,
      wavelengthNm: null,
      wavelengthUncertaintyNm: null,
      status: 'invalid',
      validationMessage: 'Higher-order maximum (n ≥ 1) must have displacement x > 0 cm.',
      note: obs.note,
    }
  }

  const wavelengthCm = computeWavelengthCm(obs.order, obs.linesPerInch, sinTheta)
  const wavelengthM = wavelengthCm !== null ? cmToM(wavelengthCm) : null
  const wavelengthNm = wavelengthCm !== null ? cmToNm(wavelengthCm) : null
  const wavelengthUncertaintyNm = cmToNm((gratingElementCm / obs.order) * sinThetaUncertainty)

  // Check if calculated wavelength is wildly unphysical (outside UV-IR band 200-1200 nm) — warn gently while keeping valid math
  const unphysical = wavelengthNm !== null && (wavelengthNm < 200 || wavelengthNm > 1200)

  return {
    id: obs.id,
    source: obs.source,
    order: obs.order,
    screenDistanceCm: obs.screenDistanceCm,
    leftDisplacementCm: obs.leftDisplacementCm,
    rightDisplacementCm: obs.rightDisplacementCm,
    linesPerInch: obs.linesPerInch,
    gratingElementCm,
    meanDisplacementCm,
    meanDisplacementUncertaintyCm: uXMean,
    sinTheta,
    sinThetaUncertainty,
    angleDeg,
    wavelengthCm,
    wavelengthM,
    wavelengthNm,
    wavelengthUncertaintyNm,
    status: unphysical ? 'invalid' : 'valid',
    validationMessage: unphysical
      ? `Computed λ = ${wavelengthNm?.toFixed(0)} nm lies outside optical range (200–1200 nm). Check n, N, D, or x.`
      : null,
    note: obs.note,
  }
}

export function computeGratingAnalysis(
  observations: GratingObservation[],
  nominalWavelengthNm: number,
  activeLinesPerInch: number,
): GratingAnalysisSummary {
  const rows = observations
    .map(computeGratingRow)
    .sort((a, b) => a.order - b.order || a.screenDistanceCm - b.screenDistanceCm)

  const validRows = rows.filter((r) => r.status === 'valid' && r.wavelengthNm !== null)
  const simulatedCount = rows.filter((r) => r.source === 'simulated').length
  const userCount = rows.filter((r) => r.source === 'user').length
  const invalidCount = rows.filter((r) => r.status === 'invalid').length

  const gActiveCm = computeGratingElementCm(activeLinesPerInch)
  const expectedSlope = gActiveCm > 0 ? (nominalWavelengthNm * 1e-7) / gActiveCm : 0

  let meanWavelengthNm: number | null = null
  let meanWavelengthCm: number | null = null
  let meanWavelengthM: number | null = null
  let stdDevWavelengthNm: number | null = null
  let meanUncertaintyNm: number | null = null
  let percentErrorMeanVsSource: number | null = null

  if (validRows.length > 0) {
    meanWavelengthNm =
      validRows.reduce((sum, r) => sum + (r.wavelengthNm ?? 0), 0) / validRows.length
    meanWavelengthCm = meanWavelengthNm * 1e-7
    meanWavelengthM = meanWavelengthNm * 1e-9
    meanUncertaintyNm =
      Math.sqrt(validRows.reduce((sum, r) => sum + (r.wavelengthUncertaintyNm ?? 0) ** 2, 0)) /
      validRows.length
    if (validRows.length >= 2) {
      const variance =
        validRows.reduce((sum, r) => sum + ((r.wavelengthNm ?? 0) - meanWavelengthNm!) ** 2, 0) /
        (validRows.length - 1)
      stdDevWavelengthNm = Math.sqrt(variance)
    }
    if (nominalWavelengthNm > 0) {
      percentErrorMeanVsSource = ((meanWavelengthNm - nominalWavelengthNm) / nominalWavelengthNm) * 100
    }
  }

  // Group valid readings by diffraction order for comparison
  const orderMap = new Map<number, ComputedGratingRow[]>()
  for (const r of validRows) {
    const arr = orderMap.get(r.order) ?? []
    arr.push(r)
    orderMap.set(r.order, arr)
  }
  const orderComparison: OrderComparisonItem[] = [...orderMap.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([order, list]) => ({
      order,
      count: list.length,
      meanWavelengthNm: list.reduce((s, r) => s + (r.wavelengthNm ?? 0), 0) / list.length,
      meanSinTheta: list.reduce((s, r) => s + r.sinTheta, 0) / list.length,
      meanAngleDeg: list.reduce((s, r) => s + r.angleDeg, 0) / list.length,
    }))

  // OLS regression of sin(theta) against diffraction order n using non-invalid rows (includes n = 0!)
  const regCandidates = rows.filter(
    (r) =>
      (r.status === 'valid' || r.status === 'zero-order') &&
      Math.abs(r.linesPerInch - activeLinesPerInch) < 1,
  )
  const distinctOrders = new Set(regCandidates.map((r) => r.order))

  let regression: GratingRegressionResult | null = null
  if (regCandidates.length >= 2 && distinctOrders.size >= 2 && gActiveCm > 0) {
    const nPts = regCandidates.length
    const xs = regCandidates.map((r) => r.order)
    const ys = regCandidates.map((r) => r.sinTheta)
    const meanX = xs.reduce((a, b) => a + b, 0) / nPts
    const meanY = ys.reduce((a, b) => a + b, 0) / nPts

    let sxx = 0
    let sxy = 0
    let syy = 0
    for (let i = 0; i < nPts; i++) {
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
      for (let i = 0; i < nPts; i++) {
        ssRes += (ys[i] - (slope * xs[i] + intercept)) ** 2
      }
      const rSquared = syy > 1e-12 ? Math.max(0, 1 - ssRes / syy) : 1
      const slopeStdError = nPts >= 3 ? Math.sqrt(ssRes / ((nPts - 2) * sxx)) : null

      const wavelengthCm = slope * gActiveCm
      const wavelengthM = cmToM(wavelengthCm)
      const wavelengthNm = cmToNm(wavelengthCm)

      let weightedVar = 0
      for (let i = 0; i < nPts; i++) {
        const dx = xs[i] - meanX
        const sig = regCandidates[i].sinThetaUncertainty
        weightedVar += dx * dx * sig * sig
      }
      const instSlopeUnc = Math.sqrt(weightedVar) / sxx
      const statSlopeUnc = slopeStdError ?? 0
      const combinedUncertaintyNm = cmToNm(Math.hypot(instSlopeUnc, statSlopeUnc) * gActiveCm)

      const percentErrorVsSource =
        nominalWavelengthNm > 0 ? ((wavelengthNm - nominalWavelengthNm) / nominalWavelengthNm) * 100 : null

      regression = {
        slope,
        slopeStdError,
        intercept,
        rSquared,
        pointCount: nPts,
        wavelengthCm,
        wavelengthM,
        wavelengthNm,
        combinedUncertaintyNm,
        percentErrorVsSource,
      }
    }
  }

  return {
    rows,
    validRows,
    simulatedCount,
    userCount,
    invalidCount,
    meanWavelengthCm,
    meanWavelengthM,
    meanWavelengthNm,
    stdDevWavelengthNm,
    meanUncertaintyNm,
    percentErrorMeanVsSource,
    orderComparison,
    regression,
    expectedSlope,
  }
}
