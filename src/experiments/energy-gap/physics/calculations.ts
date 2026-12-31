import {
  BOLTZMANN_K_J_PER_K,
  CHAMBER_SPEC,
  ELECTRON_CHARGE_C,
} from './energyGapPresets'
import {
  celsiusToKelvin,
  type EnergyGapObservation,
  type ObservationSource,
} from './energyGapModel'

export type EnergyGapRowStatus = 'valid' | 'invalid'

export interface ComputedEnergyGapRow {
  id: string
  source: ObservationSource
  temperatureC: number
  temperatureK: number
  invTempK: number
  resistanceOhm: number
  voltageV?: number
  currentMA?: number
  lnR: number | null
  status: EnergyGapRowStatus
  validationMessage: string | null
  note?: string
}

export interface EnergyGapRegressionResult {
  /** OLS slope of ln(R) against 1/T (K) — unscaled SI Kelvin */
  slopeKelvin: number
  slopeStdErrorKelvin: number | null
  /** Intercept = ln(R0) */
  intercept: number
  r0ConstantOhm: number
  /** Energy gap in joules: Eg = 2 * kB * slope */
  energyGapJ: number
  /** Energy gap in electronvolts: Eg_eV = Eg_J / e */
  energyGapEv: number
  /** Combined uncertainty in Eg (eV) from fit SE and meter least-count */
  energyGapUncertaintyEv: number
  rSquared: number
  pointCount: number
  percentErrorPct: number | null
}

export interface EnergyGapAnalysisSummary {
  rows: ComputedEnergyGapRow[]
  validRows: ComputedEnergyGapRow[]
  simulatedCount: number
  userCount: number
  invalidCount: number
  regression: EnergyGapRegressionResult | null
}

export function computeEnergyGapRow(obs: EnergyGapObservation): ComputedEnergyGapRow {
  const temperatureK = celsiusToKelvin(obs.temperatureC)
  if (!Number.isFinite(temperatureK) || temperatureK <= 0) {
    return {
      id: obs.id,
      source: obs.source,
      temperatureC: obs.temperatureC,
      temperatureK,
      invTempK: NaN,
      resistanceOhm: obs.resistanceOhm,
      voltageV: obs.voltageV,
      currentMA: obs.currentMA,
      lnR: null,
      status: 'invalid',
      validationMessage: 'Absolute temperature T must be > 0 K.',
      note: obs.note,
    }
  }

  if (!Number.isFinite(obs.resistanceOhm) || obs.resistanceOhm <= 0) {
    return {
      id: obs.id,
      source: obs.source,
      temperatureC: obs.temperatureC,
      temperatureK,
      invTempK: 1 / temperatureK,
      resistanceOhm: obs.resistanceOhm,
      voltageV: obs.voltageV,
      currentMA: obs.currentMA,
      lnR: null,
      status: 'invalid',
      validationMessage: 'Resistance R must be strictly positive (Ω).',
      note: obs.note,
    }
  }

  return {
    id: obs.id,
    source: obs.source,
    temperatureC: obs.temperatureC,
    temperatureK,
    invTempK: 1 / temperatureK,
    resistanceOhm: obs.resistanceOhm,
    voltageV: obs.voltageV,
    currentMA: obs.currentMA,
    lnR: Math.log(obs.resistanceOhm),
    status: 'valid',
    validationMessage: null,
    note: obs.note,
  }
}

export function computeEnergyGapAnalysis(
  observations: EnergyGapObservation[],
  referenceEgEv: number | null,
): EnergyGapAnalysisSummary {
  const rows = observations
    .map(computeEnergyGapRow)
    .sort((a, b) => a.temperatureC - b.temperatureC)

  const validRows = rows.filter((r) => r.status === 'valid' && r.lnR !== null)
  const distinctT = new Set(validRows.map((r) => r.temperatureK.toFixed(2)))

  let regression: EnergyGapRegressionResult | null = null

  if (validRows.length >= 2 && distinctT.size >= 2) {
    const n = validRows.length
    const xs = validRows.map((r) => r.invTempK)
    const ys = validRows.map((r) => r.lnR ?? 0)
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

    if (sxx > 1e-18) {
      const slopeKelvin = sxy / sxx
      if (slopeKelvin > 0) {
        const intercept = meanY - slopeKelvin * meanX
        let ssRes = 0
        for (let i = 0; i < n; i++) {
          ssRes += (ys[i] - (slopeKelvin * xs[i] + intercept)) ** 2
        }
        const rSquared = syy > 1e-12 ? Math.max(0, 1 - ssRes / syy) : 1
        const slopeStdErrorKelvin = n >= 3 ? Math.sqrt(ssRes / ((n - 2) * sxx)) : null

        // Propagate meter least-count error into ln(R): sigma_lnR = hypot(sigma_V/V, sigma_I/I)
        let instVar = 0
        for (let i = 0; i < n; i++) {
          const r = validRows[i]
          const dx = xs[i] - meanX
          const v = r.voltageV && r.voltageV > 0 ? r.voltageV : CHAMBER_SPEC.defaultBiasV
          const iMA = r.currentMA && r.currentMA > 0 ? r.currentMA : (v / r.resistanceOhm) * 1000
          const relR = Math.hypot(
            CHAMBER_SPEC.voltmeterResolutionV / v,
            CHAMBER_SPEC.ammeterResolutionMA / Math.max(CHAMBER_SPEC.ammeterResolutionMA, iMA),
          )
          instVar += dx * dx * relR * relR
        }
        const instSlopeUnc = Math.sqrt(instVar) / sxx
        const combinedSlopeUnc = Math.hypot(slopeStdErrorKelvin ?? 0, instSlopeUnc)

        const energyGapJ = 2 * BOLTZMANN_K_J_PER_K * slopeKelvin
        const energyGapEv = energyGapJ / ELECTRON_CHARGE_C
        const energyGapUncertaintyEv =
          (2 * BOLTZMANN_K_J_PER_K * combinedSlopeUnc) / ELECTRON_CHARGE_C

        const percentErrorPct =
          referenceEgEv !== null && referenceEgEv > 0
            ? ((energyGapEv - referenceEgEv) / referenceEgEv) * 100
            : null

        regression = {
          slopeKelvin,
          slopeStdErrorKelvin,
          intercept,
          r0ConstantOhm: Math.exp(intercept),
          energyGapJ,
          energyGapEv,
          energyGapUncertaintyEv,
          rSquared,
          pointCount: n,
          percentErrorPct,
        }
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
