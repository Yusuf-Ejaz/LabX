import { describe, expect, it } from 'vitest'
import { computeEnergyGapAnalysis, computeEnergyGapRow } from './calculations'
import {
  celsiusToKelvin,
  computeIntrinsicResistanceOhm,
  evToJoules,
  joulesToEv,
  solveEnergyGap,
  type EnergyGapObservation,
} from './energyGapModel'
import {
  BOLTZMANN_K_J_PER_K,
  ELECTRON_CHARGE_C,
  SEMICONDUCTOR_PRESETS,
} from './energyGapPresets'

describe('Semiconductor Energy Gap physics model', () => {
  it('converts Celsius to Kelvin and eV to Joules using exact SI constants', () => {
    expect(celsiusToKelvin(26.85)).toBeCloseTo(300.0, 2)
    expect(evToJoules(1)).toBe(ELECTRON_CHARGE_C)
    expect(joulesToEv(BOLTZMANN_K_J_PER_K * 300)).toBeCloseTo(0.025852, 5)
  })

  it('decreases resistance monotonically as temperature rises for Ge and Si', () => {
    for (const preset of SEMICONDUCTOR_PRESETS) {
      const r30 = computeIntrinsicResistanceOhm(celsiusToKelvin(30), preset.rRefOhm, preset.energyGapEv)
      const r60 = computeIntrinsicResistanceOhm(celsiusToKelvin(60), preset.rRefOhm, preset.energyGapEv)
      const r120 = computeIntrinsicResistanceOhm(celsiusToKelvin(120), preset.rRefOhm, preset.energyGapEv)
      expect(r60).toBeLessThan(r30)
      expect(r120).toBeLessThan(r60)
    }
  })

  it('keeps displayed voltmeter, ammeter, and measured resistance self-consistent', () => {
    const sol = solveEnergyGap({ temperatureC: 50, rRefOhm: 1000, energyGapEv: 0.67, biasVoltageV: 2.0 })
    const rFromMeters = sol.voltmeterReadingV / (sol.ammeterReadingMA * 1e-3)
    expect(sol.resistanceMeasuredOhm).toBeCloseTo(rFromMeters, 0)
    expect(sol.lnResistance).toBeCloseTo(Math.log(sol.resistanceMeasuredOhm), 6)
  })

  it('recovers Eg = 0.67 eV (Ge) and 1.12 eV (Si) accurately from OLS slope of ln(R) vs 1/T', () => {
    const temps = [30, 40, 50, 60, 70, 80, 90, 100, 110, 120]
    for (const preset of SEMICONDUCTOR_PRESETS) {
      const obs: EnergyGapObservation[] = temps.map((t, i) => {
        const sol = solveEnergyGap({
          temperatureC: t,
          rRefOhm: preset.rRefOhm,
          energyGapEv: preset.energyGapEv,
        })
        return {
          id: `${preset.id}-${i}`,
          timestamp: i,
          source: 'simulated',
          temperatureC: sol.temperatureC,
          resistanceOhm: sol.resistanceMeasuredOhm,
          voltageV: sol.voltmeterReadingV,
          currentMA: sol.ammeterReadingMA,
          modelEgEv: preset.energyGapEv,
        }
      })

      const analysis = computeEnergyGapAnalysis(obs, preset.energyGapEv)
      expect(analysis.regression).not.toBeNull()
      const reg = analysis.regression!
      expect(reg.energyGapEv).toBeCloseTo(preset.energyGapEv, 2)
      expect(reg.energyGapJ).toBeCloseTo(evToJoules(reg.energyGapEv), 24)
      expect(reg.rSquared).toBeGreaterThan(0.9999)
      expect(Math.abs(reg.percentErrorPct!)).toBeLessThan(1.0)
    }
  })

  it('rejects non-positive absolute temperatures and resistances safely', () => {
    expect(() => computeIntrinsicResistanceOhm(0, 1000, 0.67)).toThrow()
    expect(() => computeIntrinsicResistanceOhm(-10, 1000, 0.67)).toThrow()

    const badTemp = computeEnergyGapRow({
      id: 'bad-t',
      timestamp: 1,
      source: 'user',
      temperatureC: -280,
      resistanceOhm: 500,
      modelEgEv: 0.67,
    })
    expect(badTemp.status).toBe('invalid')

    const badR = computeEnergyGapRow({
      id: 'bad-r',
      timestamp: 2,
      source: 'user',
      temperatureC: 40,
      resistanceOhm: 0,
      modelEgEv: 0.67,
    })
    expect(badR.status).toBe('invalid')
  })
})
