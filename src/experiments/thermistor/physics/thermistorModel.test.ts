import { describe, expect, it } from 'vitest'
import { computeThermistorAnalysis, computeThermistorRow } from './calculations'
import {
  celsiusToKelvin,
  computeTemperatureCoefficientPerK,
  computeThermistorResistanceOhm,
  solveThermistor,
  type ThermistorObservation,
} from './thermistorModel'
import { REFERENCE_TEMP_K } from './thermistorPresets'

describe('NTC Thermistor Characteristics Physics Model', () => {
  it('converts Celsius to Kelvin and guards against non-positive absolute temperatures', () => {
    expect(celsiusToKelvin(25)).toBeCloseTo(298.15, 6)
    expect(computeThermistorResistanceOhm(0, 10000, 3950)).toBeNaN()
    expect(computeThermistorResistanceOhm(-10, 10000, 3950)).toBeNaN()
  })

  it('returns exact R0 at reference temperature T0 = 298.15 K', () => {
    const r25 = computeThermistorResistanceOhm(REFERENCE_TEMP_K, 10000, 3950)
    expect(r25).toBeCloseTo(10000, 8)
  })

  it('shows strictly decreasing resistance and negative alpha coefficient as temperature rises', () => {
    const temps = [25, 35, 45, 55, 65, 75, 85]
    let prevR = Infinity
    for (const t of temps) {
      const sol = solveThermistor({ temperatureC: t, r0Ohm: 10000, betaKelvin: 3950 })
      expect(sol.resistanceExactOhm).toBeLessThan(prevR)
      expect(sol.alphaPerK).toBeLessThan(0)
      expect(sol.alphaPctPerC).toBeCloseTo((-3950 / (sol.temperatureK ** 2)) * 100, 10)
      prevR = sol.resistanceExactOhm
    }
    expect(computeTemperatureCoefficientPerK(298.15, 3950)).toBeCloseTo(-0.04444, 4)
  })

  it('recovers material constant beta and R0 accurately via OLS regression of ln(R) vs 1/T', () => {
    const temps = [25, 35, 45, 55, 65, 75, 85]
    const obs: ThermistorObservation[] = temps.map((t, idx) => {
      const sol = solveThermistor({ temperatureC: t, r0Ohm: 10000, betaKelvin: 3950 })
      return {
        id: `t-${idx}`,
        timestamp: idx,
        source: 'simulated',
        phase: idx < 4 ? 'heating' : 'cooling',
        temperatureC: sol.temperatureC,
        resistanceOhm: sol.resistanceReadingOhm,
        r0Ohm: 10000,
        betaKelvin: 3950,
      }
    })

    const analysis = computeThermistorAnalysis(obs, 3950)
    expect(analysis.heatingCount).toBe(4)
    expect(analysis.coolingCount).toBe(3)
    expect(analysis.regression).not.toBeNull()
    expect(analysis.regression!.betaKelvin).toBeCloseTo(3950, -1) // within ~5 K due to 1 Ohm rounding
    expect(analysis.regression!.rSquared).toBeGreaterThan(0.99999)
    expect(analysis.regression!.extractedR0Ohm).toBeCloseTo(10000, -1)
    expect(Math.abs(analysis.regression!.percentErrorBetaPct!)).toBeLessThan(0.2)
  })

  it('rejects negative resistance or absolute zero temperature in manual observations', () => {
    const badR = computeThermistorRow({
      id: 'b1',
      timestamp: 0,
      source: 'user',
      phase: 'heating',
      temperatureC: 40,
      resistanceOhm: -500,
      r0Ohm: 10000,
      betaKelvin: 3950,
    })
    expect(badR.status).toBe('invalid')

    const badT = computeThermistorRow({
      id: 'b2',
      timestamp: 1,
      source: 'user',
      phase: 'cooling',
      temperatureC: -280,
      resistanceOhm: 10000,
      r0Ohm: 10000,
      betaKelvin: 3950,
    })
    expect(badT.status).toBe('invalid')
  })
})
