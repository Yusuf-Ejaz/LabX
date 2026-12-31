import { describe, expect, it } from 'vitest'
import { computePolarimeterAnalysis, computePolarimeterRow } from './calculations'
import {
  cmToDm,
  computeHalfShadeIntensities,
  computeOpticalRotationDeg,
  solvePolarimeter,
  type PolarimeterObservation,
} from './polarimeterModel'
import { OPTICAL_SOLUTION_PRESETS } from './polarimeterPresets'

describe('Polarimeter Specific Rotation physics model', () => {
  it('converts cm to dm and computes optical rotation theta = S * l * c', () => {
    expect(cmToDm(20)).toBe(2.0)
    expect(computeOpticalRotationDeg(66.5, 2.0, 0.1)).toBeCloseTo(13.3, 6)
    expect(computeOpticalRotationDeg(-92.4, 2.0, 0.1)).toBeCloseTo(-18.48, 6)
  })

  it('produces equal-brightness dark match exactly at offset = 0 deg', () => {
    const atMatch = computeHalfShadeIntensities(0, 6)
    expect(atMatch.left).toBeCloseTo(atMatch.right, 12)
    expect(atMatch.left).toBeLessThan(0.01)

    const offMatch = computeHalfShadeIntensities(5, 6)
    expect(offMatch.left).not.toBeCloseTo(offMatch.right, 3)
  })

  it('recovers S = +66.5 (sucrose), +52.7 (glucose), and -92.4 (fructose) from OLS regression', () => {
    const concs = [0.0, 0.05, 0.1, 0.15, 0.2, 0.25]
    for (const preset of OPTICAL_SOLUTION_PRESETS) {
      const obs: PolarimeterObservation[] = concs.map((c, idx) => {
        const sol = solvePolarimeter({
          concentrationGPerCm3: c,
          tubeLengthCm: 20,
          waterZeroDeg: 10.0,
          analyzerAngleDeg: 10.0,
          specificRotation: preset.specificRotation,
        })
        return {
          id: `${preset.id}-${idx}`,
          timestamp: idx,
          source: 'simulated',
          concentrationGPerCm3: c,
          tubeLengthCm: 20,
          waterZeroDeg: 10.0,
          solutionReadingDeg: sol.expectedMatchAngleDeg,
          modelSpecificRotation: preset.specificRotation,
        }
      })

      const analysis = computePolarimeterAnalysis(obs, preset.specificRotation)
      expect(analysis.regression).not.toBeNull()
      expect(analysis.regression!.specificRotation).toBeCloseTo(preset.specificRotation, 0)
      expect(Math.abs(analysis.regression!.percentErrorPct!)).toBeLessThan(0.5)
      expect(analysis.regression!.rSquared).toBeGreaterThan(0.9999)
    }
  })

  it('flags invalid tube length or negative concentration cleanly', () => {
    const bad = computePolarimeterRow({
      id: 'bad',
      timestamp: 1,
      source: 'user',
      concentrationGPerCm3: -0.1,
      tubeLengthCm: 20,
      waterZeroDeg: 0,
      solutionReadingDeg: 10,
      modelSpecificRotation: 66.5,
    })
    expect(bad.status).toBe('invalid')
  })
})
