import { describe, expect, it } from 'vitest'
import { computeGratingAnalysis, computeGratingRow } from './calculations'
import {
  cmToM,
  cmToNm,
  computeGratingElementCm,
  computeSinThetaFromScreen,
  computeWavelengthCm,
  solveDiffractionGrating,
  type GratingObservation,
} from './gratingModel'

describe('Laser Diffraction Grating Physics Model', () => {
  it('computes exact grating element g = 2.54 / N cm', () => {
    expect(computeGratingElementCm(15000)).toBeCloseTo(2.54 / 15000, 12)
    expect(computeGratingElementCm(12700)).toBeCloseTo(0.0002, 12) // 500 lines/mm exact
  })

  it('reproduces known He-Ne 632.8 nm diffraction orders for 15,000 LPI grating and rejects impossible n=3', () => {
    const sol = solveDiffractionGrating({
      laserOn: true,
      wavelengthNm: 632.8,
      linesPerInch: 15000,
      screenDistanceCm: 50,
      selectedOrder: 1,
    })

    expect(sol.maxOrder).toBe(2)
    expect(sol.orders.map((o) => o.order)).toEqual([0, 1, 2])

    // n = 1 check
    const o1 = sol.orders[1]
    expect(o1.sinTheta).toBeCloseTo(0.3737, 4)
    expect(o1.angleDeg).toBeCloseTo(21.94, 1)
    expect(o1.displacementExactCm).toBeCloseTo(20.14, 1)

    // n = 2 check
    const o2 = sol.orders[2]
    expect(o2.sinTheta).toBeCloseTo(0.7474, 4)
    expect(o2.displacementExactCm).toBeGreaterThan(o1.displacementExactCm)

    // n = 3 impossible check
    const solImpossible = solveDiffractionGrating({
      laserOn: true,
      wavelengthNm: 632.8,
      linesPerInch: 15000,
      screenDistanceCm: 50,
      selectedOrder: 3,
    })
    expect(solImpossible.selectedOrderResult.isPossible).toBe(false)
    expect(solImpossible.selectedOrderResult.wavelengthFromReadingCm).toBeNull()
  })

  it('handles zero-order diffraction (n = 0) correctly without division by zero', () => {
    const wl = computeWavelengthCm(0, 15000, 0)
    expect(wl).toBeNull()

    const row = computeGratingRow({
      id: 'z0',
      timestamp: 0,
      source: 'simulated',
      order: 0,
      screenDistanceCm: 50,
      leftDisplacementCm: 0,
      rightDisplacementCm: 0,
      linesPerInch: 15000,
    })
    expect(row.status).toBe('zero-order')
    expect(row.sinTheta).toBe(0)
    expect(row.wavelengthNm).toBeNull()
    expect(row.validationMessage).toMatch(/undefined/i)
  })

  it('recovers wavelength accurately across cm, m, and nm from screen geometry and OLS slope', () => {
    const sol = solveDiffractionGrating({
      laserOn: true,
      wavelengthNm: 532.0,
      linesPerInch: 10000,
      screenDistanceCm: 50,
      selectedOrder: 1,
    })

    const obs: GratingObservation[] = sol.orders.map((ord, idx) => ({
      id: `ord-${idx}`,
      timestamp: idx,
      source: idx === 0 ? 'simulated' : idx === 1 ? 'simulated' : 'user',
      order: ord.order,
      screenDistanceCm: 50,
      leftDisplacementCm: ord.leftDisplacementCm,
      rightDisplacementCm: ord.rightDisplacementCm,
      linesPerInch: 10000,
    }))

    const analysis = computeGratingAnalysis(obs, 532.0, 10000)
    expect(analysis.validRows.length).toBe(sol.maxOrder)
    expect(analysis.meanWavelengthNm!).toBeCloseTo(532.0, 0)
    expect(analysis.meanWavelengthM!).toBeCloseTo(cmToM(analysis.meanWavelengthCm!), 12)
    expect(cmToNm(analysis.meanWavelengthCm!)).toBeCloseTo(analysis.meanWavelengthNm!, 8)
    expect(analysis.regression).not.toBeNull()
    expect(analysis.regression!.wavelengthNm).toBeCloseTo(532.0, 0)
    expect(analysis.regression!.rSquared).toBeGreaterThan(0.9999)
  })

  it('flags physically impossible or invalid user readings cleanly', () => {
    const negD = computeGratingRow({
      id: 'bad-d',
      timestamp: 0,
      source: 'user',
      order: 1,
      screenDistanceCm: -10,
      leftDisplacementCm: 10,
      rightDisplacementCm: 10,
      linesPerInch: 15000,
    })
    expect(negD.status).toBe('invalid')

    const zeroXHighOrder = computeGratingRow({
      id: 'bad-x',
      timestamp: 1,
      source: 'user',
      order: 2,
      screenDistanceCm: 50,
      leftDisplacementCm: 0,
      rightDisplacementCm: 0,
      linesPerInch: 15000,
    })
    expect(zeroXHighOrder.status).toBe('invalid')

    const exactSin = computeSinThetaFromScreen(30, 40)
    expect(exactSin).toBeCloseTo(0.6, 12) // 3-4-5 right triangle exact!
  })
})
