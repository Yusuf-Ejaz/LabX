import {
  ACCEPTED_PLANCK_JS,
  ELEMENTARY_CHARGE_C,
  PHOTOCELL_METER_SPEC,
} from './photoelectricPresets'
import {
  evToJoules,
  joulesToEv,
  type PhotoelectricObservation,
  type ObservationSource,
} from './photoelectricModel'

export type PhotoRowStatus = 'valid' | 'invalid'

export interface ComputedPhotoRow {
  id: string
  source: ObservationSource
  colourLabel: string
  frequencyHz: number
  appliedVoltageV: number
  stoppingPotentialV: number
  workFunctionEv: number
  /** Single-point estimate h_i = (e*Vs + phi) / nu (discloses assumed cathode phi) */
  calculatedHJs: number | null
  status: PhotoRowStatus
  validationMessage: string | null
  note?: string
}

export interface PlanckRegressionResult {
  /** Slope m = dVs / dnu (V·s = J·s / C) */
  slopeVsPerHz: number
  slopeStdErrorVsPerHz: number | null
  /** Intercept c = -phi / e (V) */
  interceptV: number
  interceptStdErrorV: number | null
  rSquared: number
  pointCount: number
  /** Experimental Planck's constant h = e * slope (J·s) */
  planckHJs: number
  /** Propagated combined uncertainty on h (J·s) */
  planckUncertaintyJs: number
  /** Percentage error |h_exp - h_ref| / h_ref * 100 */
  percentErrorPct: number
  /** Work function extracted from y-intercept: phi = -e * intercept (eV) */
  extractedWorkFunctionEv: number
  /** Threshold frequency extracted from x-intercept: nu_0 = -intercept / slope (Hz) */
  extractedThresholdHz: number | null
}

export interface PhotoelectricAnalysisSummary {
  rows: ComputedPhotoRow[]
  validRows: ComputedPhotoRow[]
  simulatedCount: number
  userCount: number
  invalidCount: number
  regression: PlanckRegressionResult | null
}

export function computePhotoelectricRow(obs: PhotoelectricObservation): ComputedPhotoRow {
  if (!Number.isFinite(obs.frequencyHz) || obs.frequencyHz <= 0) {
    return {
      id: obs.id,
      source: obs.source,
      colourLabel: obs.colourLabel,
      frequencyHz: obs.frequencyHz,
      appliedVoltageV: obs.appliedVoltageV,
      stoppingPotentialV: obs.stoppingPotentialV,
      workFunctionEv: obs.workFunctionEv,
      calculatedHJs: null,
      status: 'invalid',
      validationMessage: 'Frequency must be positive (Hz).',
      note: obs.note,
    }
  }

  if (!Number.isFinite(obs.stoppingPotentialV) || obs.stoppingPotentialV < 0) {
    return {
      id: obs.id,
      source: obs.source,
      colourLabel: obs.colourLabel,
      frequencyHz: obs.frequencyHz,
      appliedVoltageV: obs.appliedVoltageV,
      stoppingPotentialV: obs.stoppingPotentialV,
      workFunctionEv: obs.workFunctionEv,
      calculatedHJs: null,
      status: 'invalid',
      validationMessage: 'Stopping potential magnitude Vs cannot be negative.',
      note: obs.note,
    }
  }

  const phiJ = evToJoules(obs.workFunctionEv)
  const calculatedHJs = (ELEMENTARY_CHARGE_C * obs.stoppingPotentialV + phiJ) / obs.frequencyHz

  return {
    id: obs.id,
    source: obs.source,
    colourLabel: obs.colourLabel,
    frequencyHz: obs.frequencyHz,
    appliedVoltageV: obs.appliedVoltageV,
    stoppingPotentialV: obs.stoppingPotentialV,
    workFunctionEv: obs.workFunctionEv,
    calculatedHJs,
    status: 'valid',
    validationMessage: null,
    note: obs.note,
  }
}

/**
 * Computes OLS linear regression of Stopping Potential Vs (V) against Frequency nu (Hz)
 * to extract experimental Planck's constant h = e * slope WITHOUT substituting h_ref.
 */
export function computePhotoelectricAnalysis(
  observations: PhotoelectricObservation[],
): PhotoelectricAnalysisSummary {
  const rows = observations
    .map(computePhotoelectricRow)
    .sort((a, b) => a.frequencyHz - b.frequencyHz)

  const validRows = rows.filter((r) => r.status === 'valid')
  const simulatedCount = rows.filter((r) => r.source === 'simulated').length
  const userCount = rows.filter((r) => r.source === 'user').length
  const invalidCount = rows.filter((r) => r.status === 'invalid').length

  let regression: PlanckRegressionResult | null = null
  const distinctNu = new Set(validRows.map((r) => r.frequencyHz))

  if (validRows.length >= 2 && distinctNu.size >= 2) {
    // Scale frequency by 1e14 Hz for numerical conditioning during OLS
    const SCALE = 1e14
    const n = validRows.length
    const xs = validRows.map((r) => r.frequencyHz / SCALE)
    const ys = validRows.map((r) => r.stoppingPotentialV)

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
      const slopeScaled = sxy / sxx // V per 1e14 Hz
      const interceptV = meanY - slopeScaled * meanX

      let ssRes = 0
      for (let i = 0; i < n; i++) {
        ssRes += (ys[i] - (slopeScaled * xs[i] + interceptV)) ** 2
      }
      const rSquared = syy > 1e-12 ? Math.max(0, 1 - ssRes / syy) : 1
      const slopeScaledSE = n >= 3 ? Math.sqrt(ssRes / ((n - 2) * sxx)) : null
      const interceptSE =
        n >= 3 ? Math.sqrt((ssRes / (n - 2)) * (1 / n + (meanX * meanX) / sxx)) : null

      // Unscale slope to V / Hz = V·s
      const slopeVsPerHz = slopeScaled / SCALE
      const slopeStdErrorVsPerHz = slopeScaledSE !== null ? slopeScaledSE / SCALE : null

      // Instrument least-count propagation: sigma_Vs = 0.01 V
      const instSlopeUncVsPerHz =
        PHOTOCELL_METER_SPEC.voltmeterResolutionV / (Math.sqrt(sxx) * SCALE)
      const combinedSlopeUnc = Math.hypot(slopeStdErrorVsPerHz ?? 0, instSlopeUncVsPerHz)

      const planckHJs = ELEMENTARY_CHARGE_C * slopeVsPerHz
      const planckUncertaintyJs = ELEMENTARY_CHARGE_C * combinedSlopeUnc
      const percentErrorPct =
        (Math.abs(planckHJs - ACCEPTED_PLANCK_JS) / ACCEPTED_PLANCK_JS) * 100

      const extractedWorkFunctionEv = joulesToEv(-interceptV * ELEMENTARY_CHARGE_C)
      const extractedThresholdHz = slopeVsPerHz > 0 ? -interceptV / slopeVsPerHz : null

      regression = {
        slopeVsPerHz,
        slopeStdErrorVsPerHz,
        interceptV,
        interceptStdErrorV: interceptSE,
        rSquared,
        pointCount: n,
        planckHJs,
        planckUncertaintyJs,
        percentErrorPct,
        extractedWorkFunctionEv,
        extractedThresholdHz,
      }
    }
  }

  return {
    rows,
    validRows,
    simulatedCount,
    userCount,
    invalidCount,
    regression,
  }
}
