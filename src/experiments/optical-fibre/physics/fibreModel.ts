import { quantizeToResolution } from '../../../core/utils/format'
import { AIR_REFRACTIVE_INDEX, RULER_SPEC } from './fibrePresets'

export type ObservationSource = 'simulated' | 'user'

export interface FibreParams {
  /** Core refractive index n1 (dimensionless) */
  coreIndex: number
  /** Cladding refractive index n2 (dimensionless, strictly < n1) */
  claddingIndex: number
  /** Surrounding medium refractive index n0 (1.000 in air) */
  mediumIndex?: number
  /** Laser launch incidence angle relative to fibre axis (degrees) */
  launchAngleDeg: number
  /** Fibre-end to circular target screen distance L (mm) */
  screenDistanceMm: number
  /** Laser wavelength (nm) — for visual color & dispersion-free note */
  wavelengthNm: number
}

export interface FibreOpticsSolution {
  coreIndex: number
  claddingIndex: number
  mediumIndex: number
  isValidGuiding: boolean
  /** Relative refractive index difference Delta = (n1^2 - n2^2) / (2 * n1^2) */
  fractionalIndexDelta: number
  /** Theoretical numerical aperture NA = sqrt(n1^2 - n2^2) */
  numericalAperture: number
  /** Acceptance half-angle in air (degrees): theta_a = arcsin(NA / n0) */
  acceptanceAngleDeg: number
  /** Full cone divergence angle 2 * theta_a (degrees) */
  fullConeAngleDeg: number
  /** Core-cladding critical angle theta_c = arcsin(n2 / n1) (degrees) */
  criticalAngleDeg: number
  /** Refracted angle inside core at input face (degrees) */
  coreRefractionAngleDeg: number
  /** Ray grazing/incidence angle at core-cladding interface (degrees): phi = 90 - theta_r */
  boundaryIncidenceDeg: number
  /** True when launched ray undergoes Total Internal Reflection (|theta_in| <= theta_a) */
  isTotalInternalReflection: boolean
  /** Exact far-field spot diameter on screen D = 2 * L * tan(theta_a) (mm) */
  spotDiameterExactMm: number
  /** Quantized spot diameter reading (0.5 mm ruler least count) */
  spotDiameterReadingMm: number
  /** Quantized distance reading (0.5 mm ruler least count) */
  screenDistanceReadingMm: number
  /** NA computed back from the quantized screen reading (shows honest ruler resolution effect) */
  naFromReading: number
  /** Acceptance angle from quantized screen reading (degrees) */
  thetaAFromReadingDeg: number
}

export interface FibreObservation {
  id: string
  timestamp: number
  source: ObservationSource
  distanceMm: number
  spotDiameterMm: number
  coreIndex: number
  claddingIndex: number
  note?: string
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI
}

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180
}

/**
 * Computes NA from screen geometry:
 *   NA = sin(theta_a) = D / sqrt(D^2 + 4 * L^2)
 */
export function computeNaFromScreen(distanceMm: number, spotDiameterMm: number): number {
  if (distanceMm <= 0 || spotDiameterMm <= 0) return 0
  return spotDiameterMm / Math.sqrt(spotDiameterMm * spotDiameterMm + 4 * distanceMm * distanceMm)
}

/**
 * Computes acceptance half-angle (degrees) from screen geometry:
 *   theta_a = arctan(D / (2 * L))
 */
export function computeAcceptanceAngleFromScreenDeg(distanceMm: number, spotDiameterMm: number): number {
  if (distanceMm <= 0 || spotDiameterMm <= 0) return 0
  return radToDeg(Math.atan(spotDiameterMm / (2 * distanceMm)))
}

/**
 * Solves step-index optical fibre ray propagation and output acceptance cone
 * deterministically from Snell's law and total internal reflection.
 */
export function solveOpticalFibre(params: FibreParams): FibreOpticsSolution {
  const n0 = params.mediumIndex ?? AIR_REFRACTIVE_INDEX
  const n1 = Math.max(1.01, params.coreIndex)
  const n2 = Math.max(1.0, Math.min(n1 - 0.001, params.claddingIndex))
  const isValidGuiding = n1 > n2

  const diffSq = Math.max(0, n1 * n1 - n2 * n2)
  const numericalAperture = Math.sqrt(diffSq)
  const fractionalIndexDelta = diffSq / (2 * n1 * n1)

  // Physical clamp in case NA >= n0 (in air, theta_a caps at 90°)
  const sinThetaA = Math.min(1, numericalAperture / n0)
  const acceptanceAngleRad = Math.asin(sinThetaA)
  const acceptanceAngleDeg = radToDeg(acceptanceAngleRad)
  const fullConeAngleDeg = 2 * acceptanceAngleDeg

  const criticalAngleDeg = radToDeg(Math.asin(Math.min(1, n2 / n1)))

  // Snell's law at air-core entrance face
  const absLaunchDeg = Math.min(89, Math.abs(params.launchAngleDeg))
  const sinThetaR = Math.min(1, (n0 * Math.sin(degToRad(absLaunchDeg))) / n1)
  const coreRefractionAngleDeg = radToDeg(Math.asin(sinThetaR))
  const boundaryIncidenceDeg = 90 - coreRefractionAngleDeg

  // Check exact TIR condition (tiny 1e-9 tolerance for boundary equality)
  const isTotalInternalReflection = boundaryIncidenceDeg + 1e-9 >= criticalAngleDeg

  const screenDistanceExactMm = Math.max(1, params.screenDistanceMm)
  const spotDiameterExactMm =
    sinThetaA >= 0.9999 ? Infinity : 2 * screenDistanceExactMm * Math.tan(acceptanceAngleRad)

  const screenDistanceReadingMm = quantizeToResolution(
    screenDistanceExactMm,
    RULER_SPEC.distanceLeastCountMm,
  )
  const spotDiameterReadingMm = Number.isFinite(spotDiameterExactMm)
    ? quantizeToResolution(spotDiameterExactMm, RULER_SPEC.diameterLeastCountMm)
    : 0

  const naFromReading = computeNaFromScreen(screenDistanceReadingMm, spotDiameterReadingMm)
  const thetaAFromReadingDeg = computeAcceptanceAngleFromScreenDeg(
    screenDistanceReadingMm,
    spotDiameterReadingMm,
  )

  return {
    coreIndex: n1,
    claddingIndex: n2,
    mediumIndex: n0,
    isValidGuiding,
    fractionalIndexDelta,
    numericalAperture,
    acceptanceAngleDeg,
    fullConeAngleDeg,
    criticalAngleDeg,
    coreRefractionAngleDeg,
    boundaryIncidenceDeg,
    isTotalInternalReflection,
    spotDiameterExactMm,
    spotDiameterReadingMm,
    screenDistanceReadingMm,
    naFromReading,
    thetaAFromReadingDeg,
  }
}

/**
 * Generates deterministic ray segments bouncing inside a 2D slab cross-section
 * of the optical fibre core (from x = 0 to x = length). Returns normalized
 * (x, y) coordinates where y in [-1, 1] spans bottom-to-top cladding walls.
 */
export interface RayBouncePoint {
  x: number
  y: number
}

export function traceCoreRay(
  length: number,
  coreHalfHeight: number,
  coreRefractionAngleDeg: number,
  launchSign: 1 | -1 = 1,
): { points: RayBouncePoint[]; escapedAt?: RayBouncePoint } {
  const angleRad = degToRad(Math.max(0.5, Math.min(75, Math.abs(coreRefractionAngleDeg))))
  const slopeAbs = Math.tan(angleRad)
  const points: RayBouncePoint[] = [{ x: 0, y: 0 }]

  let x = 0
  let y = 0
  let dir = launchSign // +1 heading to top wall, -1 heading to bottom wall

  for (let bounce = 0; bounce < 18 && x < length; bounce++) {
    const targetWallY = dir > 0 ? -coreHalfHeight : coreHalfHeight
    const dy = Math.abs(targetWallY - y)
    const dxToWall = dy / slopeAbs

    if (x + dxToWall >= length) {
      const remainingX = length - x
      const endY = y + (dir > 0 ? -1 : 1) * remainingX * slopeAbs
      points.push({ x: length, y: endY })
      break
    }

    x += dxToWall
    y = targetWallY
    points.push({ x, y })
    dir = dir > 0 ? -1 : 1
  }

  return { points }
}
