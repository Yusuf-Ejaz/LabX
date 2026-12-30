import { REFERENCE_TEMP_K, WATER_BATH_SPEC } from './thermistorPresets'
import {
  celsiusToKelvin,
  computeTemperatureCoefficientPerK,
  type ObservationSource,
  type ThermalPhase,
  type ThermistorObservation,
} from './thermistorModel'

export type ThermistorRowStatus = 'valid' | 'invalid'

export interface ComputedThermistorRow {
  id: string
  source: ObservationSource
  phase: ThermalPhase
  temperatureC: number
  temperatureK: number
  invTempK: number
  resistanceOhm: number
  lnR: number | null
  alphaPctPerC: number | null
  status: ThermistorRowStatus
  validationMessage: string | null
  note?: string
}

export interface BetaRegressionResult {
  /** Slope of ln(R) vs 1/T equals material constant beta (K) */
  betaKelvin: number
  betaStdErrorKelvin: number | null
  /** Intercept c = ln(R0) - beta / T0 */
  intercept: number
  rSquared: number
  pointCount: number
  /** Reference resistance at 25 °C (298.15 K) recovered from fit (Ω) */
  extractedR0Ohm: number
  /** Instantaneous temperature coefficient alpha at 25 °C from fitted beta (%/°C) */
  alphaAt25PctPerC: number
  /** Percentage error vs active nominal beta (%) */
  percentErrorBetaPct: number | null
  /** Combined uncertainty in beta from slope SE and instrument least count (K) */
  combinedBetaUncertaintyK: number
}

export interface ThermistorAnalysisSummary {
  rows: ComputedThermistorRow[]
  validRows: ComputedThermistorRow[]
  heatingCount: number
  coolingCount: number
  simulatedCount: number
  userCount: number
  invalidCount: number
  regression: BetaRegressionResult | null
  heatingRegression: BetaRegressionResult | null
  coolingRegression: BetaRegressionResult | null
}

export function computeThermistorRow(obs: ThermistorObservation): ComputedThermistorRow {
  const temperatureK = celsiusToKelvin(obs.temperatureC)
  if (!Number.isFinite(temperatureK) || temperatureK <= 0) {
    return {
      id: obs.id,
      source: obs.source,
      phase: obs.phase,
      temperatureC: obs.temperatureC,
      temperatureK,
      invTempK: NaN,
      resistanceOhm: obs.resistanceOhm,
      lnR: null,
      alphaPctPerC: null,
      status: 'invalid',
      validationMessage: 'Absolute temperature T must be > 0 K.',
      note: obs.note,
    }
  }

  if (!Number.isFinite(obs.resistanceOhm) || obs.resistanceOhm <= 0) {
    return {
      id: obs.id,
      source: obs.source,
      phase: obs.phase,
      temperatureC: obs.temperatureC,
      temperatureK,
      invTempK: 1 / temperatureK,
      resistanceOhm: obs.resistanceOhm,
      lnR: null,
      alphaPctPerC: null,
      status: 'invalid',
      validationMessage: 'Resistance R must be strictly positive (Ω).',
      note: obs.note,
    }
  }

  const lnR = Math.log(obs.resistanceOhm)
  const alphaPctPerC = computeTemperatureCoefficientPerK(temperatureK, obs.betaKelvin) * 100

  return {
    id: obs.id,
    source: obs.source,
    phase: obs.phase,
    temperatureC: obs.temperatureC,
    temperatureK,
    invTempK: 1 / temperatureK,
    resistanceOhm: obs.resistanceOhm,
    lnR,
    alphaPctPerC,
    status: 'valid',
    validationMessage: null,
    note: obs.note,
  }
}

function fitBetaFromRows(
  rows: ComputedThermistorRow[],
  nominalBetaK: number,
): BetaRegressionResult | null {
  const distinctT = new Set(rows.map((r) => r.temperatureK.toFixed(2)))
  if (rows.length < 2 || distinctT.size < 2) return null

  const n = rows.length
  const xs = rows.map((r) => r.invTempK)
  const ys = rows.map((r) => r.lnR ?? 0)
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

  if (sxx < 1e-18) return null

  const betaKelvin = sxy / sxx
  if (betaKelvin <= 0) return null

  const intercept = meanY - betaKelvin * meanX

  let ssRes = 0
  for (let i = 0; i < n; i++) {
    ssRes += (ys[i] - (betaKelvin * xs[i] + intercept)) ** 2
  }
  const rSquared = syy > 1e-12 ? Math.max(0, 1 - ssRes / syy) : 1
  const betaStdErrorKelvin = n >= 3 ? Math.sqrt(ssRes / ((n - 2) * sxx)) : null

  // Instrument propagation on ln(R): sigma_lnR = sigma_R / R
  let instVar = 0
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - meanX
    const sigLnR = WATER_BATH_SPEC.ohmmeterResolutionOhm / Math.max(1, rows[i].resistanceOhm)
    instVar += dx * dx * sigLnR * sigLnR
  }
  const instBetaUnc = Math.sqrt(instVar) / sxx
  const combinedBetaUncertaintyK = Math.hypot(betaStdErrorKelvin ?? 0, instBetaUnc)

  const extractedR0Ohm = Math.exp(intercept + betaKelvin / REFERENCE_TEMP_K)
  const alphaAt25PctPerC = computeTemperatureCoefficientPerK(REFERENCE_TEMP_K, betaKelvin) * 100
  const percentErrorBetaPct =
    nominalBetaK > 0 ? ((betaKelvin - nominalBetaK) / nominalBetaK) * 100 : null

  return {
    betaKelvin,
    betaStdErrorKelvin,
    intercept,
    rSquared,
    pointCount: n,
    extractedR0Ohm,
    alphaAt25PctPerC,
    percentErrorBetaPct,
    combinedBetaUncertaintyK,
  }
}

export function computeThermistorAnalysis(
  observations: ThermistorObservation[],
  nominalBetaK: number,
): ThermistorAnalysisSummary {
  const rows = observations
    .map(computeThermistorRow)
    .sort((a, b) => a.temperatureC - b.temperatureC)

  const validRows = rows.filter((r) => r.status === 'valid' && r.lnR !== null)
  const heatingRows = validRows.filter((r) => r.phase === 'heating')
  const coolingRows = validRows.filter((r) => r.phase === 'cooling')

  return {
    rows,
    validRows,
    heatingCount: rows.filter((r) => r.phase === 'heating').length,
    coolingCount: rows.filter((r) => r.phase === 'cooling').length,
    simulatedCount: rows.filter((r) => r.source === 'simulated').length,
    userCount: rows.filter((r) => r.source === 'user').length,
    invalidCount: rows.filter((r) => r.status === 'invalid').length,
    regression: fitBetaFromRows(validRows, nominalBetaK),
    heatingRegression: fitBetaFromRows(heatingRows, nominalBetaK),
    coolingRegression: fitBetaFromRows(coolingRows, nominalBetaK),
  }
}
