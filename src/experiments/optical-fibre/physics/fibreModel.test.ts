import { describe, expect, it } from 'vitest'
import { computeFibreAnalysis, computeScreenNaUncertainty } from './calculations'
import {
  computeAcceptanceAngleFromScreenDeg,
  computeNaFromScreen,
  solveOpticalFibre,
  traceCoreRay,
  type FibreObservation,
} from './fibreModel'

describe('Optical Fibre Numerical Aperture Physics Model', () => {
  it('verifies NA = sin(theta_a) = sqrt(n1^2 - n2^2) for PMMA multimode fibre in air', () => {
    const sol = solveOpticalFibre({
      coreIndex: 1.492,
      claddingIndex: 1.402,
      launchAngleDeg: 15,
      screenDistanceMm: 30,
      wavelengthNm: 650,
    })
    const expectedNa = Math.sqrt(1.492 ** 2 - 1.402 ** 2)
    expect(sol.numericalAperture).toBeCloseTo(expectedNa, 10)
    expect(Math.sin((sol.acceptanceAngleDeg * Math.PI) / 180)).toBeCloseTo(sol.numericalAperture, 10)
    expect(sol.criticalAngleDeg).toBeCloseTo(70.0, 0)
    expect(sol.isTotalInternalReflection).toBe(true)
  })

  it('distinguishes guided rays (TIR) from leaky rays exceeding acceptance angle', () => {
    const guided = solveOpticalFibre({
      coreIndex: 1.492,
      claddingIndex: 1.402,
      launchAngleDeg: 25,
      screenDistanceMm: 30,
      wavelengthNm: 650,
    })
    expect(guided.isTotalInternalReflection).toBe(true)
    expect(guided.boundaryIncidenceDeg).toBeGreaterThan(guided.criticalAngleDeg)

    const leaky = solveOpticalFibre({
      coreIndex: 1.492,
      claddingIndex: 1.402,
      launchAngleDeg: 38,
      screenDistanceMm: 30,
      wavelengthNm: 650,
    })
    expect(leaky.isTotalInternalReflection).toBe(false)
    expect(leaky.boundaryIncidenceDeg).toBeLessThan(leaky.criticalAngleDeg)
  })

  it('matches screen geometry D / sqrt(D^2 + 4L^2) identically with theoretical NA', () => {
    const sol = solveOpticalFibre({
      coreIndex: 1.46,
      claddingIndex: 1.407,
      launchAngleDeg: 10,
      screenDistanceMm: 40,
      wavelengthNm: 632.8,
    })
    const naExact = computeNaFromScreen(40, sol.spotDiameterExactMm)
    const thetaExact = computeAcceptanceAngleFromScreenDeg(40, sol.spotDiameterExactMm)
    expect(naExact).toBeCloseTo(sol.numericalAperture, 10)
    expect(thetaExact).toBeCloseTo(sol.acceptanceAngleDeg, 10)
  })

  it('recovers NA accurately from D vs L least-squares regression and distinguishes simulated vs user rows', () => {
    const theoreticalNa = Math.sqrt(1.492 ** 2 - 1.402 ** 2)
    const distances = [15, 20, 25, 30, 35, 40]
    const obs: FibreObservation[] = distances.map((L, idx) => {
      const sol = solveOpticalFibre({
        coreIndex: 1.492,
        claddingIndex: 1.402,
        launchAngleDeg: 10,
        screenDistanceMm: L,
        wavelengthNm: 650,
      })
      return {
        id: `pt-${idx}`,
        timestamp: idx,
        source: idx < 4 ? 'simulated' : 'user',
        distanceMm: sol.screenDistanceReadingMm,
        spotDiameterMm: sol.spotDiameterReadingMm,
        coreIndex: 1.492,
        claddingIndex: 1.402,
      }
    })

    const analysis = computeFibreAnalysis(obs, theoreticalNa)
    expect(analysis.simulatedCount).toBe(4)
    expect(analysis.userCount).toBe(2)
    expect(analysis.regression).not.toBeNull()
    expect(analysis.regression!.rSquared).toBeGreaterThan(0.999)
    expect(Math.abs(analysis.regression!.percentErrorVsTheory!)).toBeLessThan(1.5)
    expect(analysis.regression!.combinedNaUncertainty).toBeGreaterThan(0)
  })

  it('propagates positive finite ruler uncertainties for screen measurements', () => {
    const u = computeScreenNaUncertainty(30, 35.5)
    expect(u.naUncertainty).toBeGreaterThan(0)
    expect(u.naUncertainty).toBeLessThan(0.05)
    expect(u.angleUncertaintyDeg).toBeGreaterThan(0)
  })

  it('generates valid bouncing ray segments inside the core walls', () => {
    const trace = traceCoreRay(280, 22, 16, 1)
    expect(trace.points.length).toBeGreaterThan(2)
    expect(trace.points[0]).toEqual({ x: 0, y: 0 })
    expect(trace.points[trace.points.length - 1].x).toBe(280)
    for (const pt of trace.points) {
      expect(Math.abs(pt.y)).toBeLessThanOrEqual(22.001)
    }
  })
})
