import { quantizeToResolution } from '../../../core/utils/format'
import { POLARIMETER_SPEC } from './polarimeterPresets'

export type ObservationSource = 'simulated' | 'user'

export interface PolarimeterObservation {
  id: string
  timestamp: number
  source: ObservationSource
  /** Concentration c = m/V in g/cm³ (= g/mL) */
  concentrationGPerCm3: number
  /** Tube length l in cm */
  tubeLengthCm: number
  /** Analyzer zero reading with distilled water (°) */
  waterZeroDeg: number
  /** Analyzer equal-darkness reading with sugar solution (°) */
  solutionReadingDeg: number
  /** Active model specific rotation when simulated point was taken */
  modelSpecificRotation: number
  note?: string
}

export interface PolarimeterSolution {
  concentrationGPerCm3: number
  tubeLengthCm: number
  tubeLengthDm: number
  waterZeroDeg: number
  analyzerAngleDeg: number
  specificRotation: number
  /** True optical rotation theta = S * l * c (deg) */
  rotationExactDeg: number
  /** Quantized solution dark-match analyzer reading (LC 0.1°) */
  expectedMatchAngleDeg: number
  /** Net measured rotation at current analyzer angle relative to water zero */
  deltaFromZeroDeg: number
  /** Relative misalignment from true half-shade dark match (deg) */
  matchErrorDeg: number
  /** Malus-law normalized brightness of left half-shade semicircle (0..1) */
  leftHalfIntensity: number
  /** Malus-law normalized brightness of right half-shade semicircle (0..1) */
  rightHalfIntensity: number
  /** True when both halves match within <= 0.2° around the dark minimum */
  isMatched: boolean
}

export function cmToDm(lengthCm: number): number {
  return lengthCm / 10
}

export function computeOpticalRotationDeg(
  specificRotation: number,
  tubeLengthDm: number,
  concentrationGPerCm3: number,
): number {
  return specificRotation * tubeLengthDm * concentrationGPerCm3
}

/**
 * Malus-law intensities of the two halves of a Laurent half-shade plate.
 * Equal-brightness dark match occurs when offset === 0 (I1 = I2 = sin²(δ/2)).
 */
export function computeHalfShadeIntensities(
  offsetDeg: number,
  halfShadeAngleDeg: number = POLARIMETER_SPEC.halfShadeAngleDeg,
): { left: number; right: number } {
  const rad = ((offsetDeg - halfShadeAngleDeg / 2) * Math.PI) / 180
  const rad2 = ((offsetDeg + halfShadeAngleDeg / 2) * Math.PI) / 180
  // Equal-darkness position at offset = 0 uses crossed analyzer (90° offset from polarizer)
  const left = Math.sin(rad) ** 2
  const right = Math.sin(rad2) ** 2
  return { left, right }
}

export function solvePolarimeter(params: {
  concentrationGPerCm3: number
  tubeLengthCm: number
  waterZeroDeg: number
  analyzerAngleDeg: number
  specificRotation: number
}): PolarimeterSolution {
  const {
    concentrationGPerCm3,
    tubeLengthCm,
    waterZeroDeg,
    analyzerAngleDeg,
    specificRotation,
  } = params

  const tubeLengthDm = cmToDm(tubeLengthCm)
  const rotationExactDeg = computeOpticalRotationDeg(
    specificRotation,
    tubeLengthDm,
    concentrationGPerCm3,
  )
  const expectedMatchAngleDeg = quantizeToResolution(
    waterZeroDeg + rotationExactDeg,
    POLARIMETER_SPEC.scaleResolutionDeg,
  )
  const quantizedAnalyzer = quantizeToResolution(
    analyzerAngleDeg,
    POLARIMETER_SPEC.scaleResolutionDeg,
  )
  const matchErrorDeg = quantizedAnalyzer - (waterZeroDeg + rotationExactDeg)
  const { left, right } = computeHalfShadeIntensities(matchErrorDeg)

  return {
    concentrationGPerCm3,
    tubeLengthCm,
    tubeLengthDm,
    waterZeroDeg,
    analyzerAngleDeg: quantizedAnalyzer,
    specificRotation,
    rotationExactDeg,
    expectedMatchAngleDeg,
    deltaFromZeroDeg: Number((quantizedAnalyzer - waterZeroDeg).toFixed(1)),
    matchErrorDeg,
    leftHalfIntensity: left,
    rightHalfIntensity: right,
    isMatched: Math.abs(matchErrorDeg) <= 0.2,
  }
}
