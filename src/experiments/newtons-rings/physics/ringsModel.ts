import { quantizeToResolution } from '../../../core/utils/format'
import { MICROSCOPE_SPEC } from './opticsPresets'

export type RingSide = 'left' | 'right'

export interface NewtonsRingsParams {
  /** Wavelength of monochromatic light in nanometers (nm) */
  wavelengthNm: number
  /** True nominal radius of curvature of the plano-convex lens in centimeters (cm) */
  radiusOfCurvatureCm: number
  /** Main-scale position of the central dark spot (mm) on the travelling microscope */
  centerScaleMm: number
}

export interface VernierBreakdown {
  totalReadingMm: number
  mainScaleReadingMm: number
  vernierCoincidence: number
  leastCountMm: number
}

export interface DarkRingGeometry {
  order: number
  /** Theoretical air film thickness at dark ring center (nm) */
  airFilmThicknessNm: number
  /** Exact radius r_n = sqrt(n * lambda * R) (mm) */
  radiusExactMm: number
  /** Exact diameter D_n = 2 * sqrt(n * lambda * R) (mm) */
  diameterExactMm: number
  /** Exact squared diameter D_n^2 = 4 * n * lambda * R (mm^2) */
  diameterSqExactMm2: number
  /** Left-edge microscope scale position (mm), quantized to least count */
  leftScaleMm: number
  /** Right-edge microscope scale position (mm), quantized to least count */
  rightScaleMm: number
  /** Exact left/right offsets relative to center (mm) */
  leftOffsetExactMm: number
  rightOffsetExactMm: number
}

export interface RingObservation {
  id: string
  timestamp: number
  order: number
  /** Recorded left-side travelling microscope scale reading (mm) */
  leftScaleMm: number
  /** Recorded right-side travelling microscope scale reading (mm) */
  rightScaleMm: number
  /** Snapshot of source wavelength at measurement time (nm) */
  wavelengthNm: number
  /** Snapshot of nominal lens radius at measurement time (cm) */
  nominalRadiusCm: number
  /** Optional student note */
  note?: string
}

export function nmToMm(wavelengthNm: number): number {
  return wavelengthNm * 1e-6
}

export function cmToMm(radiusCm: number): number {
  return radiusCm * 10
}

/**
 * Computes air-film thickness t(r) under paraxial thin-film approximation (r << R):
 *   t(r) = r^2 / (2R)
 * Returns thickness in nanometers (nm) for radial position rMm (mm) and lens R (cm).
 */
export function computeAirFilmThicknessNm(radiusOffsetMm: number, radiusOfCurvatureCm: number): number {
  const rMm = Math.abs(radiusOffsetMm)
  const rCurveMm = cmToMm(radiusOfCurvatureCm)
  if (rCurveMm <= 0) return 0
  const thicknessMm = (rMm * rMm) / (2 * rCurveMm)
  return thicknessMm * 1e6
}

/**
 * Exact sphere sagitta t_exact(r) = R - sqrt(R^2 - r^2) (in nm), used for transparency
 * checks comparing paraxial approximation against exact spherical surface geometry.
 */
export function computeExactSagittaNm(radiusOffsetMm: number, radiusOfCurvatureCm: number): number {
  const rMm = Math.abs(radiusOffsetMm)
  const rCurveMm = cmToMm(radiusOfCurvatureCm)
  if (rCurveMm <= 0 || rMm >= rCurveMm) return 0
  const thicknessMm = rCurveMm - Math.sqrt(rCurveMm * rCurveMm - rMm * rMm)
  return thicknessMm * 1e6
}

/**
 * Normalized reflected-light two-beam interference intensity for Newton's rings in air (mu = 1):
 *   I(r) / I0 = sin^2(pi * r^2 / (lambda * R))
 * Includes the pi phase reversal at the optically denser lower glass plate,
 * yielding a central dark spot at r = 0 and dark rings at D_n^2 = 4 * n * lambda * R.
 */
export function computeNormalizedIntensity(
  radiusOffsetMm: number,
  wavelengthNm: number,
  radiusOfCurvatureCm: number,
): number {
  const lambdaMm = nmToMm(wavelengthNm)
  const rCurveMm = cmToMm(radiusOfCurvatureCm)
  if (lambdaMm <= 0 || rCurveMm <= 0) return 0
  const phaseHalf = (Math.PI * radiusOffsetMm * radiusOffsetMm) / (lambdaMm * rCurveMm)
  const s = Math.sin(phaseHalf)
  return s * s
}

/**
 * Exact dark ring radius r_n = sqrt(n * lambda * R) in mm.
 */
export function computeDarkRingRadiusMm(
  order: number,
  wavelengthNm: number,
  radiusOfCurvatureCm: number,
): number {
  if (order < 0) return 0
  const lambdaMm = nmToMm(wavelengthNm)
  const rCurveMm = cmToMm(radiusOfCurvatureCm)
  return Math.sqrt(order * lambdaMm * rCurveMm)
}

/**
 * Exact dark ring geometry and quantized travelling microscope left/right scale positions.
 */
export function computeDarkRingGeometry(
  order: number,
  params: NewtonsRingsParams,
): DarkRingGeometry {
  const rExactMm = computeDarkRingRadiusMm(order, params.wavelengthNm, params.radiusOfCurvatureCm)
  const dExactMm = 2 * rExactMm
  const lc = MICROSCOPE_SPEC.leastCountMm
  const leftScaleMm = quantizeToResolution(params.centerScaleMm - rExactMm, lc)
  const rightScaleMm = quantizeToResolution(params.centerScaleMm + rExactMm, lc)
  const airFilmThicknessNm = computeAirFilmThicknessNm(rExactMm, params.radiusOfCurvatureCm)

  return {
    order,
    airFilmThicknessNm,
    radiusExactMm: rExactMm,
    diameterExactMm: dExactMm,
    diameterSqExactMm2: dExactMm * dExactMm,
    leftScaleMm,
    rightScaleMm,
    leftOffsetExactMm: -rExactMm,
    rightOffsetExactMm: rExactMm,
  }
}

/**
 * Breaks a travelling microscope position (mm) into Main Scale Reading (0.5 mm step)
 * and Vernier Coincidence Division (0..49 for LC = 0.01 mm).
 * Guarantees MSR + VSC * LC === totalReadingMm exactly.
 */
export function decomposeVernierReading(scalePositionMm: number): VernierBreakdown {
  const { mainScaleDivMm, leastCountMm } = MICROSCOPE_SPEC
  const total = quantizeToResolution(scalePositionMm, leastCountMm)
  // Avoid floating-point floor edge cases by working in integer hundredths of mm
  const totalHundredths = Math.round(total * 100)
  const mainDivHundredths = Math.round(mainScaleDivMm * 100)
  const mainDivCount = Math.floor(totalHundredths / mainDivHundredths)
  const mainScaleHundredths = mainDivCount * mainDivHundredths
  const vernierCoincidence = totalHundredths - mainScaleHundredths

  return {
    totalReadingMm: total,
    mainScaleReadingMm: Number((mainScaleHundredths / 100).toFixed(2)),
    vernierCoincidence,
    leastCountMm,
  }
}

/**
 * Returns the maximum dark ring order fully visible inside the eyepiece field of view.
 */
export function computeMaxVisibleRingOrder(
  wavelengthNm: number,
  radiusOfCurvatureCm: number,
  fieldHalfWidthMm = MICROSCOPE_SPEC.fieldHalfWidthMm,
): number {
  const lambdaMm = nmToMm(wavelengthNm)
  const rCurveMm = cmToMm(radiusOfCurvatureCm)
  if (lambdaMm <= 0 || rCurveMm <= 0) return 0
  return Math.max(0, Math.floor((fieldHalfWidthMm * fieldHalfWidthMm) / (lambdaMm * rCurveMm)))
}

/**
 * Converts a visible optical wavelength (380–780 nm) into an approximate sRGB tuple
 * for physically realistic monochromatic ring visualization (Dan Bruton approximation).
 */
export function wavelengthToRgb(wavelengthNm: number): [number, number, number] {
  const wl = Math.min(780, Math.max(380, wavelengthNm))
  let r = 0
  let g = 0
  let b = 0

  if (wl < 440) {
    r = -(wl - 440) / (440 - 380)
    g = 0
    b = 1
  } else if (wl < 490) {
    r = 0
    g = (wl - 440) / (490 - 440)
    b = 1
  } else if (wl < 510) {
    r = 0
    g = 1
    b = -(wl - 510) / (510 - 490)
  } else if (wl < 580) {
    r = (wl - 510) / (580 - 510)
    g = 1
    b = 0
  } else if (wl < 645) {
    r = 1
    g = -(wl - 645) / (645 - 580)
    b = 0
  } else {
    r = 1
    g = 0
    b = 0
  }

  let factor = 1.0
  if (wl < 420) {
    factor = 0.35 + (0.65 * (wl - 380)) / (420 - 380)
  } else if (wl > 700) {
    factor = 0.35 + (0.65 * (780 - wl)) / (780 - 700)
  }

  const gamma = 0.8
  const toByte = (c: number) => (c <= 0 ? 0 : Math.round(255 * Math.pow(c * factor, gamma)))
  return [toByte(r), toByte(g), toByte(b)]
}

export function wavelengthToCssColor(wavelengthNm: number): string {
  const [r, g, b] = wavelengthToRgb(wavelengthNm)
  return `rgb(${r}, ${g}, ${b})`
}
