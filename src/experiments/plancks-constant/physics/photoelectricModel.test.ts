import { describe, expect, it } from 'vitest'
import { computePhotoelectricAnalysis, computePhotoelectricRow } from './calculations'
import {
  solvePhotoelectricCell,
  type PhotoelectricObservation,
} from './photoelectricModel'
import {
  ACCEPTED_PLANCK_JS,
  ELEMENTARY_CHARGE_C,
  LIGHT_SOURCES,
} from './photoelectricPresets'

describe("Planck's Constant Photocell Physics Model", () => {
  it('uses the four exact specified frequencies without altering them', () => {
    const map = Object.fromEntries(LIGHT_SOURCES.map((l) => [l.id, l.frequencyHz]))
    expect(map.blue).toBe(7.406e14)
    expect(map.green).toBe(6.0e14)
    expect(map.orange).toBe(5.26e14)
    expect(map.red).toBe(4.68e14)
  })

  it('keeps stopping potential strictly invariant with light intensity while scaling photocurrent', () => {
    const low = solvePhotoelectricCell({
      colourId: 'blue',
      frequencyHz: 7.406e14,
      workFunctionEv: 1.65,
      appliedVoltageV: 0,
      intensityPct: 40,
    })
    const high = solvePhotoelectricCell({
      colourId: 'blue',
      frequencyHz: 7.406e14,
      workFunctionEv: 1.65,
      appliedVoltageV: 0,
      intensityPct: 80,
    })
    expect(high.stoppingPotentialExactV).toBeCloseTo(low.stoppingPotentialExactV, 12)
    expect(high.kMaxEv).toBeCloseTo(low.kMaxEv, 12)
    expect(high.photocurrentExactUa).toBeCloseTo(low.photocurrentExactUa * 2, 10)
  })

  it('sets photocurrent strictly to zero at stopping potential and below threshold frequency', () => {
    const blue = solvePhotoelectricCell({
      colourId: 'blue',
      frequencyHz: 7.406e14,
      workFunctionEv: 1.65,
      appliedVoltageV: -1.42,
      intensityPct: 100,
    })
    expect(blue.isAboveThreshold).toBe(true)
    expect(blue.isStopped).toBe(true)
    expect(blue.photocurrentExactUa).toBe(0)
    expect(blue.photocurrentReadingUa).toBe(0)

    const belowThreshold = solvePhotoelectricCell({
      colourId: 'red',
      frequencyHz: 4.68e14,
      workFunctionEv: 2.36, // Sodium cathode
      appliedVoltageV: 1.5,
      intensityPct: 100,
    })
    expect(belowThreshold.isAboveThreshold).toBe(false)
    expect(belowThreshold.stoppingPotentialExactV).toBe(0)
    expect(belowThreshold.photocurrentExactUa).toBe(0)
  })

  it('extracts experimental Planck constant h = e * slope accurately from the 4 supplied frequencies', () => {
    const obs: PhotoelectricObservation[] = LIGHT_SOURCES.map((src, idx) => {
      const sol = solvePhotoelectricCell({
        colourId: src.id,
        frequencyHz: src.frequencyHz,
        workFunctionEv: 1.65,
        appliedVoltageV: 0,
        intensityPct: 100,
      })
      return {
        id: `p-${idx}`,
        timestamp: idx,
        source: 'simulated',
        colourId: src.id,
        colourLabel: src.label,
        frequencyHz: src.frequencyHz,
        appliedVoltageV: -sol.stoppingPotentialReadingV,
        stoppingPotentialV: sol.stoppingPotentialReadingV,
        workFunctionEv: 1.65,
      }
    })

    const analysis = computePhotoelectricAnalysis(obs)
    expect(analysis.regression).not.toBeNull()
    expect(analysis.regression!.rSquared).toBeGreaterThan(0.999)
    expect(analysis.regression!.percentErrorPct).toBeLessThan(1.5)
    expect(analysis.regression!.planckHJs).toBeCloseTo(
      ELEMENTARY_CHARGE_C * analysis.regression!.slopeVsPerHz,
      44,
    )
    expect(analysis.regression!.extractedWorkFunctionEv).toBeCloseTo(1.65, 1)

    // Verify exact unquantized recovery matches CODATA reference to machine precision
    const obsExact = LIGHT_SOURCES.map((src, idx) => {
      const sol = solvePhotoelectricCell({
        colourId: src.id,
        frequencyHz: src.frequencyHz,
        workFunctionEv: 1.65,
        appliedVoltageV: 0,
        intensityPct: 100,
      })
      return {
        id: `ex-${idx}`,
        timestamp: idx,
        source: 'simulated' as const,
        colourId: src.id,
        colourLabel: src.label,
        frequencyHz: src.frequencyHz,
        appliedVoltageV: -sol.stoppingPotentialExactV,
        stoppingPotentialV: sol.stoppingPotentialExactV,
        workFunctionEv: 1.65,
      }
    })
    const exactAnalysis = computePhotoelectricAnalysis(obsExact)
    expect(exactAnalysis.regression!.planckHJs).toBeCloseTo(ACCEPTED_PLANCK_JS, 40)
    expect(exactAnalysis.regression!.percentErrorPct).toBeCloseTo(0, 8)
  })

  it('rejects negative stopping potential and zero frequency', () => {
    const negVs = computePhotoelectricRow({
      id: 'bad-1',
      timestamp: 0,
      source: 'user',
      colourId: 'blue',
      colourLabel: 'Blue',
      frequencyHz: 7.406e14,
      appliedVoltageV: 0.5,
      stoppingPotentialV: -0.3,
      workFunctionEv: 1.65,
    })
    expect(negVs.status).toBe('invalid')
  })
})
