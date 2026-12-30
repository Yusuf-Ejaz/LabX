import { quantizeToResolution } from '../../../core/utils/format'
import {
  ACCEPTED_PLANCK_JS,
  ELEMENTARY_CHARGE_C,
  PHOTOCELL_METER_SPEC,
  type LightColourId,
} from './photoelectricPresets'

export type ObservationSource = 'simulated' | 'user'

export interface PhotoelectricParams {
  colourId: LightColourId
  frequencyHz: number
  /** Cathode work function phi (eV) */
  workFunctionEv: number
  /** Applied collector voltage relative to cathode (V). Negative = retarding potential. */
  appliedVoltageV: number
  /** Relative light intensity (20..100%). Scales photocurrent, NOT Vs or Kmax. */
  intensityPct: number
}

export interface PhotoelectricSolution {
  colourId: LightColourId
  frequencyHz: number
  workFunctionEv: number
  workFunctionJ: number
  thresholdFrequencyHz: number
  photonEnergyJ: number
  photonEnergyEv: number
  isAboveThreshold: boolean
  /** Maximum photoelectron kinetic energy Kmax = max(0, h*nu - phi) in Joules and eV */
  kMaxJ: number
  kMaxEv: number
  /** Exact stopping potential Vs = Kmax / e (V) */
  stoppingPotentialExactV: number
  /** Stopping potential quantized to voltmeter least count (0.01 V) */
  stoppingPotentialReadingV: number
  /** Applied collector voltage (V) — negative means retarding */
  appliedVoltageV: number
  /** Current retarding potential magnitude max(0, -Vapplied) (V) */
  retardingVoltageV: number
  intensityPct: number
  saturationCurrentUa: number
  /** Exact photocurrent I(V) in uA (strictly 0 when below threshold or V_applied <= -Vs) */
  photocurrentExactUa: number
  /** Quantized microammeter reading (0.01 uA least count) */
  photocurrentReadingUa: number
  isStopped: boolean
}

export interface PhotoelectricObservation {
  id: string
  timestamp: number
  source: ObservationSource
  colourId: LightColourId | 'custom'
  colourLabel: string
  frequencyHz: number
  /** Applied retarding voltage recorded at extinction (usually -Vs, V) */
  appliedVoltageV: number
  /** Stopping potential magnitude Vs (V, >= 0) */
  stoppingPotentialV: number
  /** Photocathode work function assumed when reading was recorded (eV) */
  workFunctionEv: number
  note?: string
}

export function evToJoules(ev: number): number {
  return ev * ELEMENTARY_CHARGE_C
}

export function joulesToEv(j: number): number {
  return j / ELEMENTARY_CHARGE_C
}

/**
 * Computes threshold frequency nu_0 = phi / h (in Hz) for a work function phi (eV).
 */
export function computeThresholdFrequencyHz(workFunctionEv: number, h = ACCEPTED_PLANCK_JS): number {
  return evToJoules(Math.max(0, workFunctionEv)) / h
}

/**
 * Evaluates Einstein's photoelectric equation and realistic monotonic I-V photocell curve.
 * Key invariants:
 * - Below threshold frequency (nu <= nu_0): Kmax = 0, Vs = 0, I = 0 for all intensities.
 * - Above threshold: Vs = (h*nu - phi)/e is independent of light intensity.
 * - At or beyond stopping potential (V_applied <= -Vs): I = 0 identically.
 */
export function solvePhotoelectricCell(params: PhotoelectricParams): PhotoelectricSolution {
  const frequencyHz = Math.max(0, params.frequencyHz)
  const workFunctionEv = Math.max(0.1, params.workFunctionEv)
  const workFunctionJ = evToJoules(workFunctionEv)
  const thresholdFrequencyHz = workFunctionJ / ACCEPTED_PLANCK_JS

  const photonEnergyJ = ACCEPTED_PLANCK_JS * frequencyHz
  const photonEnergyEv = joulesToEv(photonEnergyJ)
  const isAboveThreshold = photonEnergyJ > workFunctionJ + 1e-24

  const kMaxJ = isAboveThreshold ? photonEnergyJ - workFunctionJ : 0
  const kMaxEv = joulesToEv(kMaxJ)
  const stoppingPotentialExactV = kMaxJ / ELEMENTARY_CHARGE_C
  const stoppingPotentialReadingV = quantizeToResolution(
    stoppingPotentialExactV,
    PHOTOCELL_METER_SPEC.voltmeterResolutionV,
  )

  const appliedVoltageV = quantizeToResolution(
    Math.max(PHOTOCELL_METER_SPEC.voltmeterMinV, Math.min(PHOTOCELL_METER_SPEC.voltmeterMaxV, params.appliedVoltageV)),
    PHOTOCELL_METER_SPEC.voltmeterResolutionV,
  )
  const retardingVoltageV = Math.max(0, -appliedVoltageV)

  const intensityFrac = Math.max(0, Math.min(1, params.intensityPct / 100))
  const saturationCurrentUa = isAboveThreshold
    ? PHOTOCELL_METER_SPEC.baseSaturationCurrentUa * intensityFrac
    : 0

  let photocurrentExactUa = 0
  if (isAboveThreshold && appliedVoltageV > -stoppingPotentialExactV) {
    const vSat = PHOTOCELL_METER_SPEC.saturationVoltageV
    if (appliedVoltageV >= vSat) {
      photocurrentExactUa = saturationCurrentUa
    } else {
      const u = (appliedVoltageV + stoppingPotentialExactV) / (vSat + stoppingPotentialExactV)
      photocurrentExactUa = saturationCurrentUa * (1 - Math.pow(Math.max(0, 1 - u), 1.8))
    }
  }

  const photocurrentReadingUa = quantizeToResolution(
    photocurrentExactUa,
    PHOTOCELL_METER_SPEC.microammeterResolutionUa,
  )

  const isStopped = !isAboveThreshold || appliedVoltageV <= -stoppingPotentialExactV + 1e-9

  return {
    colourId: params.colourId,
    frequencyHz,
    workFunctionEv,
    workFunctionJ,
    thresholdFrequencyHz,
    photonEnergyJ,
    photonEnergyEv,
    isAboveThreshold,
    kMaxJ,
    kMaxEv,
    stoppingPotentialExactV,
    stoppingPotentialReadingV,
    appliedVoltageV,
    retardingVoltageV,
    intensityPct: params.intensityPct,
    saturationCurrentUa,
    photocurrentExactUa,
    photocurrentReadingUa,
    isStopped,
  }
}

/**
 * Generates deterministic I-V characteristic curve points for the active light source
 * and intensity over [-2.0 V, +2.0 V].
 */
export function generatePhotocurrentCurve(
  params: Omit<PhotoelectricParams, 'appliedVoltageV'>,
  samples = 80,
): { v: number; iUa: number }[] {
  const minV = PHOTOCELL_METER_SPEC.voltmeterMinV
  const maxV = PHOTOCELL_METER_SPEC.voltmeterMaxV
  const pts: { v: number; iUa: number }[] = []
  for (let i = 0; i <= samples; i++) {
    const v = minV + ((maxV - minV) * i) / samples
    const sol = solvePhotoelectricCell({ ...params, appliedVoltageV: v })
    pts.push({ v, iUa: sol.photocurrentExactUa })
  }
  return pts
}
