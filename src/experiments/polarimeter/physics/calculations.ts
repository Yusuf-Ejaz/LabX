import { POLARIMETER_SPEC } from './polarimeterPresets'
import {
  cmToDm,
  type ObservationSource,
  type PolarimeterObservation,
} from './polarimeterModel'

export interface ComputedPolarimeterRow {
  id: string
  source: ObservationSource
  concentrationGPerCm3: number
  tubeLengthCm: number
  tubeLengthDm: number
  waterZeroDeg: number
  solutionReadingDeg: number
  rotationDeg: number
  specificRotation: number | null
  status: 'valid' | 'invalid'
  validationMessage: string | null
}

export interface PolarimeterRegressionResult {
  /** OLS slope of theta (deg) vs c (g/cm³): equals S * l */
  slopeDegPerConc: number
  interceptDeg: number
  /** Specific rotation extracted from slope / mean(l_dm) */
  specificRotation: number
  /** Combined uncertainty in S [deg·dm⁻¹·(g/cm³)⁻¹] */
  uncertainty: number
  meanSpecificRotation: number | null
  rSquared: number
  pointCount: number
  percentErrorPct: number | null
}

export interface PolarimeterAnalysisSummary {
  rows: ComputedPolarimeterRow[]
  validRows: ComputedPolarimeterRow[]
  simulatedCount: number
  userCount: number
  invalidCount: number
  regression: PolarimeterRegressionResult | null
}

export function computePolarimeterRow(obs: PolarimeterObservation): ComputedPolarimeterRow {
  const tubeLengthDm = cmToDm(obs.tubeLengthCm)
  const rotationDeg = obs.solutionReadingDeg - obs.waterZeroDeg

  if (!Number.isFinite(tubeLengthDm) || tubeLengthDm <= 0) {
    return {
      id: obs.id,
      source: obs.source,
      concentrationGPerCm3: obs.concentrationGPerCm3,
      tubeLengthCm: obs.tubeLengthCm,
      tubeLengthDm,
      waterZeroDeg: obs.waterZeroDeg,
      solutionReadingDeg: obs.solutionReadingDeg,
      rotationDeg,
      specificRotation: null,
      status: 'invalid',
      validationMessage: 'Tube length l must be > 0 cm.',
    }
  }

  if (!Number.isFinite(obs.concentrationGPerCm3) || obs.concentrationGPerCm3 < 0) {
    return {
      id: obs.id,
      source: obs.source,
      concentrationGPerCm3: obs.concentrationGPerCm3,
      tubeLengthCm: obs.tubeLengthCm,
      tubeLengthDm,
      waterZeroDeg: obs.waterZeroDeg,
      solutionReadingDeg: obs.solutionReadingDeg,
      rotationDeg,
      specificRotation: null,
      status: 'invalid',
      validationMessage: 'Concentration c must be ≥ 0 g/cm³.',
    }
  }

  const specificRotation =
    obs.concentrationGPerCm3 > 0
      ? rotationDeg / (tubeLengthDm * obs.concentrationGPerCm3)
      : null

  return {
    id: obs.id,
    source: obs.source,
    concentrationGPerCm3: obs.concentrationGPerCm3,
    tubeLengthCm: obs.tubeLengthCm,
    tubeLengthDm,
    waterZeroDeg: obs.waterZeroDeg,
    solutionReadingDeg: obs.solutionReadingDeg,
    rotationDeg,
    specificRotation,
    status: 'valid',
    validationMessage: null,
  }
}

export function computePolarimeterAnalysis(
  observations: PolarimeterObservation[],
  referenceSpecificRotation: number,
): PolarimeterAnalysisSummary {
  const rows = observations
    .map(computePolarimeterRow)
    .sort((a, b) => a.concentrationGPerCm3 - b.concentrationGPerCm3)

  const validRows = rows.filter((r) => r.status === 'valid')
  const nonZeroS = validRows
    .map((r) => r.specificRotation)
    .filter((s): s is number => s !== null && Number.isFinite(s))
  const meanSpecificRotation =
    nonZeroS.length > 0 ? nonZeroS.reduce((a, b) => a + b, 0) / nonZeroS.length : null

  const distinctC = new Set(validRows.map((r) => r.concentrationGPerCm3.toFixed(4)))
  let regression: PolarimeterRegressionResult | null = null

  if (validRows.length >= 2 && distinctC.size >= 2) {
    const n = validRows.length
    const xs = validRows.map((r) => r.concentrationGPerCm3 * r.tubeLengthDm) // effective (l*c)
    const ys = validRows.map((r) => r.rotationDeg)
    const meanX = xs.reduce((a, b) => a + b, 0) / n
    const meanY = ys.reduce((a, b) => a + b, 0) / n
    const meanL = validRows.reduce((a, b) => a + b.tubeLengthDm, 0) / n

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
      const specificRotation = sxy / sxx
      const interceptDeg = meanY - specificRotation * meanX
      let ssRes = 0
      for (let i = 0; i < n; i++) {
        ssRes += (ys[i] - (specificRotation * xs[i] + interceptDeg)) ** 2
      }
      const rSquared = syy > 1e-12 ? Math.max(0, 1 - ssRes / syy) : 1
      const se = n >= 3 ? Math.sqrt(ssRes / ((n - 2) * sxx)) : 0
      const instTheta = Math.SQRT2 * POLARIMETER_SPEC.scaleResolutionDeg
      const instUnc = instTheta / Math.sqrt(sxx)
      const uncertainty = Math.hypot(se, instUnc)
      const percentErrorPct =
        Math.abs(referenceSpecificRotation) > 1e-6
          ? ((specificRotation - referenceSpecificRotation) / Math.abs(referenceSpecificRotation)) * 100
          : null

      regression = {
        slopeDegPerConc: specificRotation * meanL,
        interceptDeg,
        specificRotation,
        uncertainty,
        meanSpecificRotation,
        rSquared,
        pointCount: n,
        percentErrorPct,
      }
    }
  }

  return {
    rows,
    validRows,
    simulatedCount: rows.filter((r) => r.source === 'simulated').length,
    userCount: rows.filter((r) => r.source === 'user').length,
    invalidCount: rows.filter((r) => r.status === 'invalid').length,
    regression,
  }
}
