import { useEffect, useRef, useState } from 'react'
import { MICROSCOPE_SPEC } from '../physics/opticsPresets'
import {
  computeDarkRingGeometry,
  computeNormalizedIntensity,
  decomposeVernierReading,
  wavelengthToRgb,
  type NewtonsRingsParams,
  type RingSide,
} from '../physics/ringsModel'
import { quantizeToResolution } from '../../../core/utils/format'

interface NewtonsRingsViewerProps {
  params: NewtonsRingsParams
  microscopeOffsetMm: number
  selectedOrder: number
  selectedSide: RingSide
  showRingGuide: boolean
  onMicroscopeMove: (offsetMm: number) => void
  onToggleRingGuide: (show: boolean) => void
}

const CANVAS_SIZE = 440

export function NewtonsRingsViewer({
  params,
  microscopeOffsetMm,
  selectedOrder,
  selectedSide,
  showRingGuide,
  onMicroscopeMove,
  onToggleRingGuide,
}: NewtonsRingsViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const overlayRef = useRef<SVGSVGElement | null>(null)
  const [dragging, setDragging] = useState(false)

  const halfFov = MICROSCOPE_SPEC.fieldHalfWidthMm
  const scaleMm = params.centerScaleMm + microscopeOffsetMm
  const vernier = decomposeVernierReading(scaleMm)
  const selectedRing = computeDarkRingGeometry(selectedOrder, params)
  const targetOffsetMm = selectedSide === 'left' ? selectedRing.leftOffsetExactMm : selectedRing.rightOffsetExactMm
  const alignmentErrorMm = microscopeOffsetMm - targetOffsetMm
  const isAligned = Math.abs(alignmentErrorMm) <= 0.025
  const currentIntensity = computeNormalizedIntensity(
    microscopeOffsetMm,
    params.wavelengthNm,
    params.radiusOfCurvatureCm,
  )

  // Render pixel-accurate concentric interference rings on canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const size = CANVAS_SIZE
    const img = ctx.createImageData(size, size)
    const data = img.data
    const [sr, sg, sb] = wavelengthToRgb(params.wavelengthNm)
    const center = size / 2
    const mmPerPx = (halfFov * 2) / size
    const apertureRadiusPx = center - 4

    for (let y = 0; y < size; y++) {
      const dy = y - center
      for (let x = 0; x < size; x++) {
        const dx = x - center
        const distPx = Math.hypot(dx, dy)
        const idx = (y * size + x) * 4

        if (distPx > apertureRadiusPx) {
          // Dark microscope eyepiece barrel vignette
          data[idx] = 14
          data[idx + 1] = 19
          data[idx + 2] = 22
          data[idx + 3] = 255
          continue
        }

        const rMm = distPx * mmPerPx
        const intensity = computeNormalizedIntensity(
          rMm,
          params.wavelengthNm,
          params.radiusOfCurvatureCm,
        )
        // Slight radial edge vignetting simulating real condenser illumination falloff
        const edgeRatio = distPx / apertureRadiusPx
        const illumination = 0.8 + 0.2 * (1 - edgeRatio * edgeRatio)
        // Tiny ambient pedestal so dark rings read deep charcoal instead of flat digital void
        const lum = (0.04 + 0.96 * intensity) * illumination

        data[idx] = Math.round(sr * lum)
        data[idx + 1] = Math.round(sg * lum)
        data[idx + 2] = Math.round(sb * lum)
        data[idx + 3] = 255
      }
    }

    ctx.putImageData(img, 0, 0)
  }, [params.wavelengthNm, params.radiusOfCurvatureCm, halfFov])

  const pointerToOffsetMm = (clientX: number) => {
    const svg = overlayRef.current
    if (!svg) return null
    const rect = svg.getBoundingClientRect()
    if (rect.width <= 0) return null
    const frac = (clientX - rect.left) / rect.width
    const rawOffset = (frac - 0.5) * 2 * halfFov
    const clamped = Math.max(-halfFov, Math.min(halfFov, rawOffset))
    return quantizeToResolution(clamped, MICROSCOPE_SPEC.leastCountMm)
  }

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    setDragging(true)
    e.currentTarget.setPointerCapture?.(e.pointerId)
    const offset = pointerToOffsetMm(e.clientX)
    if (offset !== null) onMicroscopeMove(offset)
  }

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging) return
    const offset = pointerToOffsetMm(e.clientX)
    if (offset !== null) onMicroscopeMove(offset)
  }

  const handlePointerUp = () => setDragging(false)

  const crosswireX = ((microscopeOffsetMm / (halfFov * 2)) + 0.5) * CANVAS_SIZE
  const selectedRingRadiusPx = (selectedRing.radiusExactMm / (halfFov * 2)) * CANVAS_SIZE
  const selectedTargetX = ((targetOffsetMm / (halfFov * 2)) + 0.5) * CANVAS_SIZE

  return (
    <div className="rounded-xl border border-rule bg-panel shadow-xs">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-4 py-2.5">
        <div>
          <h2 className="text-sm font-bold text-ink">
            Microscope Eyepiece — Concentric Interference Pattern
          </h2>
          <p className="text-[11px] text-ink-muted">
            Click or drag across the eyepiece to translate the vertical crosswire (LC = 0.01 mm)
          </p>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-ink-muted">
          <input
            type="checkbox"
            checked={showRingGuide}
            onChange={(e) => onToggleRingGuide(e.target.checked)}
            className="accent-lab-primary"
          />
          Highlight Ring n={selectedOrder}
        </label>
      </div>

      {/* Hybrid Canvas + Interactive SVG Reticle */}
      <div className="flex flex-col items-center gap-3 bg-[#141a1d] p-4 sm:p-5">
        <div className="relative aspect-square w-full max-w-[400px] overflow-hidden rounded-full border-4 border-[#32414d] shadow-[inset_0_0_24px_rgba(0,0,0,0.65)]">
          <canvas
            ref={canvasRef}
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            className="block h-full w-full"
          />

          <svg
            ref={overlayRef}
            viewBox={`0 0 ${CANVAS_SIZE} ${CANVAS_SIZE}`}
            className="absolute inset-0 h-full w-full cursor-crosshair touch-none"
            role="application"
            aria-label={`Interactive microscope eyepiece showing Newton's rings. Current crosswire position ${vernier.totalReadingMm.toFixed(2)} mm.`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            {/* Optional guide circle for selected dark ring n */}
            {showRingGuide && selectedRingRadiusPx > 2 && selectedRingRadiusPx < CANVAS_SIZE / 2 && (
              <g pointerEvents="none">
                <circle
                  cx={CANVAS_SIZE / 2}
                  cy={CANVAS_SIZE / 2}
                  r={selectedRingRadiusPx}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="1.4"
                  strokeDasharray="6 4"
                  opacity="0.9"
                />
                <circle
                  cx={selectedTargetX}
                  cy={CANVAS_SIZE / 2}
                  r="5"
                  fill="none"
                  stroke={isAligned ? '#4ade80' : '#38bdf8'}
                  strokeWidth="1.8"
                />
              </g>
            )}

            {/* Fixed horizontal reference crosswire */}
            <line
              x1="0"
              y1={CANVAS_SIZE / 2}
              x2={CANVAS_SIZE}
              y2={CANVAS_SIZE / 2}
              stroke="rgba(255,255,255,0.65)"
              strokeWidth="1"
              pointerEvents="none"
            />

            {/* Millimeter tick marks along horizontal diameter */}
            {[-6, -4, -2, 0, 2, 4, 6].map((mm) => {
              const x = ((mm / (halfFov * 2)) + 0.5) * CANVAS_SIZE
              return (
                <g key={mm} pointerEvents="none">
                  <line
                    x1={x}
                    y1={CANVAS_SIZE / 2 - 5}
                    x2={x}
                    y2={CANVAS_SIZE / 2 + 5}
                    stroke="rgba(255,255,255,0.55)"
                    strokeWidth="1"
                  />
                  {mm !== 0 && (
                    <text
                      x={x}
                      y={CANVAS_SIZE / 2 + 16}
                      textAnchor="middle"
                      fontSize="10"
                      fontFamily="monospace"
                      fill="rgba(255,255,255,0.8)"
                    >
                      {mm > 0 ? `+${mm}` : mm}
                    </text>
                  )}
                </g>
              )
            })}

            {/* Movable vertical microscope crosswire */}
            <line
              x1={crosswireX}
              y1="0"
              x2={crosswireX}
              y2={CANVAS_SIZE}
              stroke={isAligned ? '#4ade80' : '#ffffff'}
              strokeWidth={isAligned ? 2 : 1.5}
              pointerEvents="none"
            />
            <circle
              cx={crosswireX}
              cy={CANVAS_SIZE / 2}
              r="3.5"
              fill={isAligned ? '#4ade80' : '#ef4444'}
              pointerEvents="none"
            />
          </svg>
        </div>

        {/* Eyepiece Telemetry & Vernier Readout Strip */}
        <div className="grid w-full max-w-[540px] grid-cols-2 gap-2 rounded-lg border border-bezel-edge bg-bezel px-3 py-2.5 font-mono text-[11px] text-slate-200 sm:grid-cols-4">
          <div>
            <span className="block text-[9px] uppercase text-slate-400">Main Scale (MSR)</span>
            <span className="font-bold text-lcd-text tabular-nums">
              {vernier.mainScaleReadingMm.toFixed(2)} mm
            </span>
          </div>
          <div>
            <span className="block text-[9px] uppercase text-slate-400">Vernier (VSC)</span>
            <span className="font-bold text-lcd-text tabular-nums">
              {vernier.vernierCoincidence} × 0.01
            </span>
          </div>
          <div>
            <span className="block text-[9px] uppercase text-slate-400">Total Reading</span>
            <span
              className="font-bold text-white tabular-nums"
              data-testid="microscope-total-reading"
            >
              {vernier.totalReadingMm.toFixed(2)} mm
            </span>
          </div>
          <div>
            <span className="block text-[9px] uppercase text-slate-400">Intensity I/I₀</span>
            <span className="font-bold text-lcd-amber tabular-nums">
              {(currentIntensity * 100).toFixed(1)}%
            </span>
          </div>
        </div>

        {/* Alignment indicator relative to selected ring edge */}
        <div className="flex flex-wrap items-center justify-center gap-3 text-[11px]">
          <span
            className={`rounded-full px-2.5 py-0.5 font-mono font-semibold ${
              isAligned
                ? 'bg-emerald-950/90 text-emerald-300 ring-1 ring-emerald-500/40'
                : 'bg-slate-800 text-slate-300'
            }`}
          >
            {isAligned
              ? `Aligned on dark ring n=${selectedOrder} (${selectedSide})`
              : `Δ to n=${selectedOrder} (${selectedSide}): ${alignmentErrorMm >= 0 ? '+' : ''}${alignmentErrorMm.toFixed(2)} mm`}
          </span>
          <span className="font-mono text-slate-400">
            FOV: ±{halfFov.toFixed(1)} mm · Center x₀ = {params.centerScaleMm.toFixed(2)} mm
          </span>
        </div>
      </div>
    </div>
  )
}
