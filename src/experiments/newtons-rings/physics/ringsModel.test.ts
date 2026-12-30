import { describe, expect, it } from 'vitest'
import { computeNewtonsRingsAnalysis } from './calculations'
import { MICROSCOPE_SPEC } from './opticsPresets'
import {
  computeAirFilmThicknessNm,
  computeDarkRingGeometry,
  computeDarkRingRadiusMm,
  computeExactSagittaNm,
  computeMaxVisibleRingOrder,
  computeNormalizedIntensity,
  decomposeVernierReading,
  wavelengthToRgb,
  type RingObservation,
} from './ringsModel'

describe("Newton's Rings Physics Model", () => {
  it('produces a central dark spot (I = 0) at r = 0 due to pi phase shift', () => {
    const centerI = computeNormalizedIntensity(0, 589.3, 100)
    expect(centerI).toBeCloseTo(0, 12)
  })

  it('produces exact dark minima at D_n^2 = 4 n lambda R and bright maxima halfway between', () => {
    const lambdaNm = 589.3
    const radiusCm = 100

    for (const n of [1, 2, 5, 10, 15]) {
      const rn = computeDarkRingRadiusMm(n, lambdaNm, radiusCm)
      const intensityDark = computeNormalizedIntensity(rn, lambdaNm, radiusCm)
      expect(intensityDark).toBeCloseTo(0, 10)

      // Half-order bright ring r = sqrt((n - 0.5) * lambda * R)
      const rBright = Math.sqrt((n - 0.5) * lambdaNm * 1e-6 * radiusCm * 10)
      const intensityBright = computeNormalizedIntensity(rBright, lambdaNm, radiusCm)
      expect(intensityBright).toBeCloseTo(1, 10)
    }
  })

  it('keeps paraxial air-film thickness within 0.01% of exact sphere sagitta for typical lab rings', () => {
    const tParaxial = computeAirFilmThicknessNm(5.0, 100)
    const tExact = computeExactSagittaNm(5.0, 100)
    const relDiff = Math.abs(tParaxial - tExact) / tExact
    expect(relDiff).toBeLessThan(1e-4)
  })

  it('decomposes travelling microscope readings into exact MSR + VSC * LC', () => {
    const cases = [7.57, 10.0, 12.43, 14.89, 5.5, 6.01]
    for (const value of cases) {
      const v = decomposeVernierReading(value)
      expect(v.vernierCoincidence).toBeGreaterThanOrEqual(0)
      expect(v.vernierCoincidence).toBeLessThan(MICROSCOPE_SPEC.vernierDivisions)
      expect(v.mainScaleReadingMm + v.vernierCoincidence * v.leastCountMm).toBeCloseTo(value, 6)
    }
  })

  it('computes sensible maximum visible ring count and wavelength RGB colors', () => {
    const maxNa = computeMaxVisibleRingOrder(589.3, 100, 7.5)
    expect(maxNa).toBeGreaterThan(20)

    const [rNa, gNa, bNa] = wavelengthToRgb(589.3)
    expect(rNa).toBeGreaterThan(220)
    expect(gNa).toBeGreaterThan(180)
    expect(bNa).toBe(0)

    const [rG, gG] = wavelengthToRgb(546.1)
    expect(gG).toBeGreaterThan(rG)
  })

  it('recovers true lens radius of curvature R within microscope resolution using OLS D_n^2 vs n regression', () => {
    const lambdaNm = 589.3
    const trueRadiusCm = 100.0
    const orders = [2, 4, 6, 8, 10, 12, 14, 16]

    const obs: RingObservation[] = orders.map((n, idx) => {
      const g = computeDarkRingGeometry(n, {
        wavelengthNm: lambdaNm,
        radiusOfCurvatureCm: trueRadiusCm,
        centerScaleMm: 10.0,
      })
      return {
        id: `ring-${idx}`,
        timestamp: idx,
        order: n,
        leftScaleMm: g.leftScaleMm,
        rightScaleMm: g.rightScaleMm,
        wavelengthNm: lambdaNm,
        nominalRadiusCm: trueRadiusCm,
      }
    })

    const analysis = computeNewtonsRingsAnalysis(obs, lambdaNm, trueRadiusCm)
    expect(analysis.regression).not.toBeNull()
    expect(analysis.regression!.radiusCm).toBeCloseTo(trueRadiusCm, 0)
    expect(analysis.regression!.rSquared).toBeGreaterThan(0.9999)
    expect(Math.abs(analysis.regression!.percentErrorVsNominal!)).toBeLessThan(0.5)
    expect(analysis.regression!.combinedUncertaintyCm).toBeGreaterThan(0)
    expect(analysis.meanPairRadiusCm!).toBeCloseTo(trueRadiusCm, 0)
    expect(analysis.pairEstimates.length).toBe(4)
  })

  it('scales slope proportionally to wavelength and radius of curvature', () => {
    const obsA: RingObservation[] = [4, 8, 12].map((n, idx) => {
      const g = computeDarkRingGeometry(n, {
        wavelengthNm: 546.1,
        radiusOfCurvatureCm: 150,
        centerScaleMm: 10,
      })
      return {
        id: `a-${idx}`,
        timestamp: idx,
        order: n,
        leftScaleMm: g.leftScaleMm,
        rightScaleMm: g.rightScaleMm,
        wavelengthNm: 546.1,
        nominalRadiusCm: 150,
      }
    })
    const resA = computeNewtonsRingsAnalysis(obsA, 546.1, 150)
    // Quantized to 0.01 mm microscope least count across 3 rings -> < 1% realistic error
    expect(Math.abs(resA.regression!.percentErrorVsNominal!)).toBeLessThan(1.0)
    expect(resA.regression!.slopeMm2PerRing).toBeCloseTo(4 * 546.1e-6 * 1500, 1)

    // Unquantized exact ring edges recover R identically to machine precision
    const obsExact: RingObservation[] = [4, 8, 12].map((n, idx) => {
      const g = computeDarkRingGeometry(n, {
        wavelengthNm: 546.1,
        radiusOfCurvatureCm: 150,
        centerScaleMm: 10,
      })
      return {
        id: `e-${idx}`,
        timestamp: idx,
        order: n,
        leftScaleMm: 10 + g.leftOffsetExactMm,
        rightScaleMm: 10 + g.rightOffsetExactMm,
        wavelengthNm: 546.1,
        nominalRadiusCm: 150,
      }
    })
    const resExact = computeNewtonsRingsAnalysis(obsExact, 546.1, 150)
    expect(resExact.regression!.radiusCm).toBeCloseTo(150, 8)
    expect(resExact.regression!.slopeMm2PerRing).toBeCloseTo(4 * 546.1e-6 * 1500, 8)
  })
})
