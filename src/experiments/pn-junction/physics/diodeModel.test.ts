import { describe, expect, it } from 'vitest'
import {
  computeSaturationCurrentA,
  computeThermalVoltageV,
  solveDiodeCircuit,
  solveDiodeCurrentAtVoltage,
  type ObservationPoint,
} from './diodeModel'
import { DIODE_PRESETS, REFERENCE_TEMP_K } from './diodePresets'
import { computeAnalysisSummary, fitIdealityFactor } from './calculations'

describe('PN Junction Diode Physics Solver', () => {
  it('computes exact thermal voltage at 25 °C (298.15 K)', () => {
    const vt = computeThermalVoltageV(REFERENCE_TEMP_K)
    expect(vt).toBeCloseTo(0.0256926, 6)
  })

  it('reduces Is(T) identically to Is0 at reference temperature', () => {
    expect(computeSaturationCurrentA(DIODE_PRESETS.silicon, REFERENCE_TEMP_K)).toBeCloseTo(
      DIODE_PRESETS.silicon.is0Amps,
      18,
    )
    expect(computeSaturationCurrentA(DIODE_PRESETS.germanium, REFERENCE_TEMP_K)).toBeCloseTo(
      DIODE_PRESETS.germanium.is0Amps,
      15,
    )
  })

  it('increases reverse saturation current strongly with temperature', () => {
    const is25 = computeSaturationCurrentA(DIODE_PRESETS.silicon, 298.15)
    const is45 = computeSaturationCurrentA(DIODE_PRESETS.silicon, 318.15)
    expect(is45).toBeGreaterThan(is25 * 2)
  })

  it('satisfies KVL exactly (Vs = Vd + Id * Rs) and converges in forward & reverse bias', () => {
    const fwd = solveDiodeCircuit({
      diode: DIODE_PRESETS.silicon,
      bias: 'forward',
      supplyMagnitudeV: 3.0,
      seriesResistanceOhm: 330,
      temperatureC: 25,
    })
    expect(fwd.converged).toBe(true)
    expect(fwd.diodeVoltageExactV + fwd.currentExactA * 330).toBeCloseTo(3.0, 9)
    expect(fwd.diodeVoltageExactV).toBeGreaterThan(0.6)
    expect(fwd.diodeVoltageExactV).toBeLessThan(0.75)

    const rev = solveDiodeCircuit({
      diode: DIODE_PRESETS.silicon,
      bias: 'reverse',
      supplyMagnitudeV: 15.0,
      seriesResistanceOhm: 330,
      temperatureC: 25,
    })
    expect(rev.converged).toBe(true)
    expect(rev.diodeVoltageExactV + rev.currentExactA * 330).toBeCloseTo(-15.0, 9)
    expect(rev.currentUaExact).toBeLessThan(0)
    expect(Math.abs(rev.currentUaExact)).toBeGreaterThan(0.1)
    expect(Math.abs(rev.currentUaExact)).toBeLessThan(5)
  })

  it('yields zero current and zero voltage when supply voltage is 0 V', () => {
    const zero = solveDiodeCircuit({
      diode: DIODE_PRESETS.germanium,
      bias: 'forward',
      supplyMagnitudeV: 0,
      seriesResistanceOhm: 330,
      temperatureC: 25,
    })
    expect(zero.currentExactA).toBeCloseTo(0, 12)
    expect(zero.diodeVoltageExactV).toBeCloseTo(0, 12)
    expect(zero.voltmeterReadingV).toBe(0)
    expect(zero.ammeterReadingDisplay).toBe(0)
  })

  it('shows realistic knee difference between Germanium (~0.25 V) and Silicon (~0.65 V)', () => {
    const si = solveDiodeCircuit({
      diode: DIODE_PRESETS.silicon,
      bias: 'forward',
      supplyMagnitudeV: 2.0,
      seriesResistanceOhm: 330,
      temperatureC: 25,
    })
    const ge = solveDiodeCircuit({
      diode: DIODE_PRESETS.germanium,
      bias: 'forward',
      supplyMagnitudeV: 2.0,
      seriesResistanceOhm: 330,
      temperatureC: 25,
    })
    expect(ge.diodeVoltageExactV).toBeLessThan(0.32)
    expect(ge.diodeVoltageExactV).toBeGreaterThan(0.18)
    expect(si.diodeVoltageExactV).toBeGreaterThan(0.6)
    expect(si.diodeVoltageExactV).toBeLessThan(0.72)
  })

  it('is strictly monotonic with supply voltage in forward bias', () => {
    const voltages = [0, 0.2, 0.4, 0.6, 1.0, 2.0, 4.0, 5.0]
    let prevI = -1
    for (const vs of voltages) {
      const sol = solveDiodeCircuit({
        diode: DIODE_PRESETS.silicon,
        bias: 'forward',
        supplyMagnitudeV: vs,
        seriesResistanceOhm: 330,
        temperatureC: 25,
      })
      expect(sol.currentExactA).toBeGreaterThan(prevI)
      prevI = sol.currentExactA
    }
  })

  it('quantizes instrument readings deterministically to stated resolution', () => {
    const a = solveDiodeCircuit({
      diode: DIODE_PRESETS.silicon,
      bias: 'forward',
      supplyMagnitudeV: 1.8,
      seriesResistanceOhm: 330,
      temperatureC: 25,
    })
    const b = solveDiodeCircuit({
      diode: DIODE_PRESETS.silicon,
      bias: 'forward',
      supplyMagnitudeV: 1.8,
      seriesResistanceOhm: 330,
      temperatureC: 25,
    })
    expect(a.voltmeterReadingV).toBe(b.voltmeterReadingV)
    expect(a.ammeterReadingDisplay).toBe(b.ammeterReadingDisplay)
    expect(Number((a.voltmeterReadingV * 100).toFixed(4)) % 1).toBe(0)
  })

  it('recovers true diode ideality factor η and saturation current Is from semi-log regression', () => {
    const diode = DIODE_PRESETS.silicon
    const supplySteps = [0.6, 0.8, 1.0, 1.4, 2.0, 3.0, 4.0]
    const obs: ObservationPoint[] = supplySteps.map((vs, idx) => {
      const sol = solveDiodeCircuit({
        diode,
        bias: 'forward',
        supplyMagnitudeV: vs,
        seriesResistanceOhm: 330,
        temperatureC: 25,
      })
      return {
        id: `pt-${idx}`,
        timestamp: idx,
        bias: 'forward',
        diodeId: diode.id,
        diodeSymbol: diode.symbol,
        supplyMagnitudeV: vs,
        seriesResistanceOhm: 330,
        temperatureC: 25,
        diodeVoltageV: sol.voltmeterReadingV,
        currentDisplay: sol.ammeterReadingDisplay,
        currentUnit: 'mA',
        diodeVoltageExactV: sol.diodeVoltageExactV,
        currentExactA: sol.currentExactA,
      }
    })

    const reg = fitIdealityFactor(obs, diode)
    expect(reg).not.toBeNull()
    expect(reg!.idealityFactor).toBeCloseTo(diode.idealityFactor, 2)
    expect(reg!.rSquared).toBeGreaterThan(0.9999)

    const summary = computeAnalysisSummary(obs, diode)
    expect(summary.kneeEstimate).not.toBeNull()
    expect(summary.kneeEstimate!.kneeVoltageV).toBeGreaterThan(0.55)
    expect(summary.kneeEstimate!.kneeVoltageV).toBeLessThan(0.7)
    expect(summary.dynamicForwardResistanceOhm).toBeGreaterThan(0)
    expect(summary.dynamicForwardResistanceOhm!).toBeLessThan(summary.staticForwardResistanceOhm!)
  })

  it('matches forward circuit current when calling solveDiodeCurrentAtVoltage with exact Vd', () => {
    const diode = DIODE_PRESETS.germanium
    const sol = solveDiodeCircuit({
      diode,
      bias: 'forward',
      supplyMagnitudeV: 2.5,
      seriesResistanceOhm: 470,
      temperatureC: 30,
    })
    const directI = solveDiodeCurrentAtVoltage(diode, sol.diodeVoltageExactV, 30)
    expect(directI).toBeCloseTo(sol.currentExactA, 9)
  })
})
