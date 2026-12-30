import { quantizeToResolution } from '../../../core/utils/format'
import { CM_PER_INCH, SCALE_SPEC } from './gratingPresets'

export type ObservationSource = 'simulated' | 'user'

export interface GratingParams {
  laserOn: boolean
  /** True source wavelength in nanometres (nm) */
  wavelengthNm: number
  /** Grating line density N in lines per inch (LPI) */
  linesPerInch: number
  /** Grating-to-screen perpendicular distance D in centimetres (cm) */
  screenDistanceCm: number
  /** Currently selected/inspected diffraction order n (0, 1, 2, ...) */
  selectedOrder: number
}

export interface DiffractionOrderResult {
  order: number
  isZeroOrder: boolean
  isPossible: boolean
  /** sin(theta) = n * lambda / g (dimensionless) */
  sinTheta: number
  /** Diffraction angle theta (degrees) */
  angleDeg: number
  /** Exact horizontal spot displacement on screen x = D * tan(theta) (cm) */
  displacementExactCm: number
  /** Left displacement reading on metre rule (cm, quantized to 0.1 cm) */
  leftDisplacementCm: number
  /** Right displacement reading on metre rule (cm, quantized to 0.1 cm) */
  rightDisplacementCm: number
  /** Mean displacement magnitude x_mean = (|xL| + |xR|) / 2 (cm) */
  meanDisplacementCm: number
  /** sin(theta) from quantized screen reading */
  sinThetaFromReading: number
  /** Calculated wavelength from quantized reading in cm (null for n=0 or impossible) */
  wavelengthFromReadingCm: number | null
  wavelengthFromReadingNm: number | null
}

export interface GratingOpticsSolution {
  laserOn: boolean
  /** Source wavelength converted to cm */
  wavelengthCm: number
  /** Source wavelength in m */
  wavelengthM: number
  /** Source wavelength in nm */
  wavelengthNm: number
  linesPerInch: number
  linesPerCm: number
  linesPerMm: number
  /** Grating element g = 2.54 / N (cm) */
  gratingElementCm: number
  /** Grating element g (m) */
  gratingElementM: number
  /** Grating element g (um) */
  gratingElementUm: number
  screenDistanceCm: number
  /** Highest physically possible diffraction order floor(g / lambda) */
  maxOrder: number
  /** All physically observable non-negative orders [0, 1, ..., maxOrder] */
  orders: DiffractionOrderResult[]
  /** Result object for the currently selected order (including impossible indicator if > maxOrder) */
  selectedOrderResult: DiffractionOrderResult
}

export interface GratingObservation {
  id: string
  timestamp: number
  source: ObservationSource
  /** Diffraction order n (>= 0) */
  order: number
  /** Grating-to-screen distance D (cm) */
  screenDistanceCm: number
  /** Left-side displacement xL magnitude (cm) */
  leftDisplacementCm: number
  /** Right-side displacement xR magnitude (cm) */
  rightDisplacementCm: number
  /** Grating line density N (lines per inch) at time of reading */
  linesPerInch: number
  note?: string
}

export function nmToCm(nm: number): number {
  return nm * 1e-7
}

export function cmToNm(cm: number): number {
  return cm * 1e7
}

export function cmToM(cm: number): number {
  return cm * 1e-2
}

/**
 * Grating element g = 2.54 / N (in cm) for N lines per inch.
 */
export function computeGratingElementCm(linesPerInch: number): number {
  if (!Number.isFinite(linesPerInch) || linesPerInch <= 0) return 0
  return CM_PER_INCH / linesPerInch
}

/**
 * Computes sin(theta) from perpendicular screen distance D and lateral displacement x (same length unit):
 *   sin(theta) = x / sqrt(x^2 + D^2)
 */
export function computeSinThetaFromScreen(displacementCm: number, distanceCm: number): number {
  if (distanceCm <= 0 || displacementCm < 0) return 0
  if (displacementCm === 0) return 0
  return displacementCm / Math.sqrt(displacementCm * displacementCm + distanceCm * distanceCm)
}

/**
 * Computes wavelength in cm directly from user/lab grating parameters:
 *   lambda (cm) = (2.54 * sinTheta) / (n * N) = (g * sinTheta) / n
 * Returns null for zero order (n = 0, undefined 0/0) or invalid inputs.
 */
export function computeWavelengthCm(
  order: number,
  linesPerInch: number,
  sinTheta: number,
): number | null {
  if (order <= 0 || linesPerInch <= 0 || !Number.isFinite(sinTheta) || sinTheta < 0 || sinTheta > 1) {
    return null
  }
  return (CM_PER_INCH * sinTheta) / (order * linesPerInch)
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI
}

/**
 * Evaluates a single diffraction order n for a given grating and screen distance.
 */
export function evaluateOrder(
  order: number,
  wavelengthCm: number,
  gratingElementCm: number,
  linesPerInch: number,
  screenDistanceCm: number,
): DiffractionOrderResult {
  const safeOrder = Math.max(0, Math.round(order))
  if (safeOrder === 0) {
    return {
      order: 0,
      isZeroOrder: true,
      isPossible: true,
      sinTheta: 0,
      angleDeg: 0,
      displacementExactCm: 0,
      leftDisplacementCm: 0,
      rightDisplacementCm: 0,
      meanDisplacementCm: 0,
      sinThetaFromReading: 0,
      wavelengthFromReadingCm: null,
      wavelengthFromReadingNm: null,
    }
  }

  const rawSin = gratingElementCm > 0 ? (safeOrder * wavelengthCm) / gratingElementCm : Infinity
  const isPossible = rawSin > 0 && rawSin < 1.0

  if (!isPossible) {
    return {
      order: safeOrder,
      isZeroOrder: false,
      isPossible: false,
      sinTheta: rawSin,
      angleDeg: NaN,
      displacementExactCm: NaN,
      leftDisplacementCm: NaN,
      rightDisplacementCm: NaN,
      meanDisplacementCm: NaN,
      sinThetaFromReading: NaN,
      wavelengthFromReadingCm: null,
      wavelengthFromReadingNm: null,
    }
  }

  const thetaRad = Math.asin(rawSin)
  const displacementExactCm = screenDistanceCm * Math.tan(thetaRad)
  const quantizedX = quantizeToResolution(displacementExactCm, SCALE_SPEC.displacementLeastCountCm)
  const sinThetaFromReading = computeSinThetaFromScreen(quantizedX, screenDistanceCm)
  const wlReadingCm = computeWavelengthCm(safeOrder, linesPerInch, sinThetaFromReading)

  return {
    order: safeOrder,
    isZeroOrder: false,
    isPossible: true,
    sinTheta: rawSin,
    angleDeg: radToDeg(thetaRad),
    displacementExactCm,
    leftDisplacementCm: quantizedX,
    rightDisplacementCm: quantizedX,
    meanDisplacementCm: quantizedX,
    sinThetaFromReading,
    wavelengthFromReadingCm: wlReadingCm,
    wavelengthFromReadingNm: wlReadingCm !== null ? cmToNm(wlReadingCm) : null,
  }
}

/**
 * Solves the entire transmission diffraction grating optical system deterministically.
 */
export function solveDiffractionGrating(params: GratingParams): GratingOpticsSolution {
  const linesPerInch = Math.max(500, params.linesPerInch)
  const screenDistanceCm = Math.max(1, params.screenDistanceCm)
  const wavelengthNm = Math.max(380, Math.min(780, params.wavelengthNm))
  const wavelengthCm = nmToCm(wavelengthNm)
  const wavelengthM = cmToM(wavelengthCm)
  const gratingElementCm = computeGratingElementCm(linesPerInch)
  const gratingElementM = cmToM(gratingElementCm)
  const gratingElementUm = gratingElementCm * 1e4
  const linesPerCm = linesPerInch / CM_PER_INCH
  const linesPerMm = linesPerCm / 10

  // Strict < 1 prevents order grazing right along grating plane at exactly 90 deg
  const ratio = wavelengthCm > 0 ? gratingElementCm / wavelengthCm : 0
  const maxOrder = Math.max(0, Math.min(8, Math.floor(ratio - 1e-9)))

  const orders: DiffractionOrderResult[] = []
  for (let n = 0; n <= maxOrder; n++) {
    orders.push(evaluateOrder(n, wavelengthCm, gratingElementCm, linesPerInch, screenDistanceCm))
  }

  const selectedOrderResult =
    orders.find((o) => o.order === params.selectedOrder) ??
    evaluateOrder(params.selectedOrder, wavelengthCm, gratingElementCm, linesPerInch, screenDistanceCm)

  return {
    laserOn: params.laserOn,
    wavelengthCm,
    wavelengthM,
    wavelengthNm,
    linesPerInch,
    linesPerCm,
    linesPerMm,
    gratingElementCm,
    gratingElementM,
    gratingElementUm,
    screenDistanceCm,
    maxOrder,
    orders,
    selectedOrderResult,
  }
}

/**
 * Converts a visible wavelength (380–780 nm) into an approximate sRGB tuple
 * for physically realistic laser beam and fringe coloration.
 */
export function wavelengthToRgb(wavelengthNm: number): [number, number, number] {
  const wl = Math.min(780, Math.max(380, wavelengthNm))
  let r = 0
  let g = 0
  let b = 0

  if (wl < 440) {
    r = -(wl - 440) / (440 - 380)
    b = 1
  } else if (wl < 490) {
    g = (wl - 440) / (490 - 440)
    b = 1
  } else if (wl < 510) {
    g = 1
    b = -(wl - 510) / (510 - 490)
  } else if (wl < 580) {
    r = (wl - 510) / (580 - 510)
    g = 1
  } else if (wl < 645) {
    r = 1
    g = -(wl - 645) / (645 - 580)
  } else {
    r = 1
  }

  let factor = 1.0
  if (wl < 420) factor = 0.35 + (0.65 * (wl - 380)) / (420 - 380)
  else if (wl > 700) factor = 0.35 + (0.65 * (780 - wl)) / (780 - 700)

  const gamma = 0.8
  const toByte = (c: number) => (c <= 0 ? 0 : Math.round(255 * Math.pow(c * factor, gamma)))
  return [toByte(r), toByte(g), toByte(b)]
}

export function wavelengthToCssColor(wavelengthNm: number): string {
  const [r, g, b] = wavelengthToRgb(wavelengthNm)
  return `rgb(${r}, ${g}, ${b})`
}
