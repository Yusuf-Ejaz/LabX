import { Crosshair, FastForward, PlusCircle, RotateCcw } from 'lucide-react'
import { KnobSlider } from '../../../components/ui/KnobSlider'
import {
  MICROSCOPE_SPEC,
  RADIUS_PRESETS_CM,
  WAVELENGTH_PRESETS,
} from '../physics/opticsPresets'
import type { RingSide } from '../physics/ringsModel'

interface RingsControlsProps {
  wavelengthNm: number
  radiusOfCurvatureCm: number
  microscopeOffsetMm: number
  centerScaleMm: number
  selectedOrder: number
  maxVisibleOrder: number
  selectedSide: RingSide
  capturedLeftMm: number | null
  capturedRightMm: number | null
  isFreeMode: boolean
  onWavelengthChange: (nm: number) => void
  onRadiusChange: (cm: number) => void
  onMicroscopeOffsetChange: (offsetMm: number) => void
  onCenterScaleChange: (centerMm: number) => void
  onOrderChange: (order: number) => void
  onSideChange: (side: RingSide) => void
  onSnapToSelectedEdge: (side: RingSide) => void
  onCaptureLeft: () => void
  onCaptureRight: () => void
  onRecordRing: () => void
  onRunSweep: () => void
  onResetCrosswire: () => void
}

export function RingsControls({
  wavelengthNm,
  radiusOfCurvatureCm,
  microscopeOffsetMm,
  centerScaleMm,
  selectedOrder,
  maxVisibleOrder,
  selectedSide,
  capturedLeftMm,
  capturedRightMm,
  isFreeMode,
  onWavelengthChange,
  onRadiusChange,
  onMicroscopeOffsetChange,
  onCenterScaleChange,
  onOrderChange,
  onSideChange,
  onSnapToSelectedEdge,
  onCaptureLeft,
  onCaptureRight,
  onRecordRing,
  onRunSweep,
  onResetCrosswire,
}: RingsControlsProps) {
  const canRecord = capturedLeftMm !== null && capturedRightMm !== null
  const previewDiameter =
    canRecord ? Math.abs(capturedRightMm - capturedLeftMm).toFixed(2) : null

  return (
    <div className="space-y-4 rounded-xl border border-rule bg-panel p-4 shadow-xs">
      <div className="flex items-center justify-between border-b border-rule pb-2.5">
        <h2 className="text-sm font-bold text-ink">Optical Bench Controls</h2>
        <button
          type="button"
          onClick={onResetCrosswire}
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold text-ink-muted hover:bg-panel-subtle hover:text-ink"
          aria-label="Center microscope crosswire"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          Center
        </button>
      </div>

      {/* Wavelength Presets + Slider */}
      <div className="space-y-2">
        <span className="block text-xs font-bold text-ink">Monochromatic Source (λ)</span>
        <div className="grid grid-cols-2 gap-1.5">
          {WAVELENGTH_PRESETS.map((preset) => {
            const active = Math.abs(wavelengthNm - preset.wavelengthNm) < 0.2
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onWavelengthChange(preset.wavelengthNm)}
                aria-pressed={active}
                className={`rounded-lg border px-2 py-1.5 text-left transition ${
                  active
                    ? 'border-lab-primary bg-lab-primary-soft text-lab-primary'
                    : 'border-rule bg-panel text-ink-muted hover:border-rule-strong hover:text-ink'
                }`}
              >
                <div className="text-[11px] font-bold leading-tight">{preset.name}</div>
                <div className="font-mono text-[10px] opacity-80">{preset.wavelengthNm} nm</div>
              </button>
            )
          })}
        </div>
        <KnobSlider
          id="wavelength-slider"
          label="Wavelength (λ)"
          value={wavelengthNm}
          min={435}
          max={680}
          step={1}
          fineStep={0.1}
          unit="nm"
          description="Visible spectrum"
          onChange={onWavelengthChange}
        />
      </div>

      {/* Lens Radius of Curvature */}
      <div className="space-y-2 rounded-lg border border-rule bg-panel-subtle p-3">
        <div className="flex flex-wrap items-center justify-between gap-1">
          <span className="text-xs font-bold text-ink">Plano-Convex Lens (R)</span>
          <div className="flex flex-wrap gap-1">
            {RADIUS_PRESETS_CM.map((p) => (
              <button
                key={p.valueCm}
                type="button"
                onClick={() => onRadiusChange(p.valueCm)}
                aria-pressed={Math.abs(radiusOfCurvatureCm - p.valueCm) < 0.1}
                className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold transition ${
                  Math.abs(radiusOfCurvatureCm - p.valueCm) < 0.1
                    ? 'bg-lab-primary text-white'
                    : 'bg-panel text-ink-muted hover:text-ink'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <KnobSlider
          id="radius-slider"
          label="Radius of Curvature (R)"
          value={radiusOfCurvatureCm}
          min={40}
          max={200}
          step={5}
          fineStep={1}
          unit="cm"
          description={`${(radiusOfCurvatureCm / 100).toFixed(2)} m`}
          onChange={onRadiusChange}
        />
      </div>

      {/* Ring Selection & Crosswire Control */}
      <div className="space-y-2.5 rounded-lg border border-rule bg-panel-subtle p-3">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="ring-order-select" className="text-xs font-bold text-ink">
            Target Dark Ring (n)
          </label>
          <select
            id="ring-order-select"
            value={Math.min(selectedOrder, Math.max(1, maxVisibleOrder))}
            onChange={(e) => onOrderChange(Number(e.target.value))}
            className="rounded-md border border-rule bg-panel px-2 py-1 font-mono text-xs font-bold text-ink"
          >
            {Array.from({ length: Math.min(20, Math.max(1, maxVisibleOrder)) }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                n = {n}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Snap crosswire to ring edge">
          <button
            type="button"
            onClick={() => {
              onSideChange('left')
              onSnapToSelectedEdge('left')
            }}
            aria-pressed={selectedSide === 'left'}
            className={`inline-flex items-center justify-center gap-1 rounded-md border px-2 py-1.5 text-[11px] font-semibold transition ${
              selectedSide === 'left'
                ? 'border-lab-primary bg-lab-primary text-white'
                : 'border-rule bg-panel text-ink hover:border-lab-primary-border'
            }`}
          >
            <Crosshair className="h-3 w-3" aria-hidden="true" />
            Align Left (xL)
          </button>
          <button
            type="button"
            onClick={() => {
              onSideChange('right')
              onSnapToSelectedEdge('right')
            }}
            aria-pressed={selectedSide === 'right'}
            className={`inline-flex items-center justify-center gap-1 rounded-md border px-2 py-1.5 text-[11px] font-semibold transition ${
              selectedSide === 'right'
                ? 'border-lab-primary bg-lab-primary text-white'
                : 'border-rule bg-panel text-ink hover:border-lab-primary-border'
            }`}
          >
            <Crosshair className="h-3 w-3" aria-hidden="true" />
            Align Right (xR)
          </button>
        </div>

        <KnobSlider
          id="microscope-slider"
          label="Crosswire Offset (Δx)"
          value={microscopeOffsetMm}
          min={-MICROSCOPE_SPEC.travelHalfRangeMm}
          max={MICROSCOPE_SPEC.travelHalfRangeMm}
          step={0.1}
          fineStep={MICROSCOPE_SPEC.leastCountMm}
          unit="mm"
          accentColor="#1d4ed8"
          description="LC = 0.01 mm fine"
          onChange={onMicroscopeOffsetChange}
        />
      </div>

      {/* Free Mode optical center offset */}
      {isFreeMode && (
        <div className="rounded-lg border border-rule bg-panel-subtle p-3">
          <KnobSlider
            id="center-scale-slider"
            label="Reference Zero Scale (x₀)"
            value={centerScaleMm}
            min={8}
            max={20}
            step={0.5}
            fineStep={0.05}
            unit="mm"
            description="Bench scale zero offset"
            onChange={onCenterScaleChange}
          />
        </div>
      )}

      {/* Capture Left / Right Readings */}
      <div className="space-y-2 border-t border-rule pt-2">
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={onCaptureLeft}
            className="rounded-lg border border-rule bg-panel-subtle px-2.5 py-2 text-left text-[11px] transition hover:border-lab-primary-border hover:bg-lab-primary-soft"
          >
            <span className="block font-bold text-ink">Capture Left (xL)</span>
            <span className="font-mono text-[11px] text-lab-primary tabular-nums">
              {capturedLeftMm !== null ? `${capturedLeftMm.toFixed(2)} mm` : 'Not set'}
            </span>
          </button>
          <button
            type="button"
            onClick={onCaptureRight}
            className="rounded-lg border border-rule bg-panel-subtle px-2.5 py-2 text-left text-[11px] transition hover:border-lab-primary-border hover:bg-lab-primary-soft"
          >
            <span className="block font-bold text-ink">Capture Right (xR)</span>
            <span className="font-mono text-[11px] text-lab-primary tabular-nums">
              {capturedRightMm !== null ? `${capturedRightMm.toFixed(2)} mm` : 'Not set'}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={onRecordRing}
          disabled={!canRecord}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-lab-primary px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-lab-primary-hover disabled:cursor-not-allowed disabled:opacity-45"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          {previewDiameter
            ? `Record Ring n=${selectedOrder} (D = ${previewDiameter} mm)`
            : `Capture xL & xR for Ring n=${selectedOrder}`}
        </button>

        <button
          type="button"
          onClick={onRunSweep}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-lab-primary-border bg-lab-primary-soft px-3 py-2 text-xs font-semibold text-lab-primary transition hover:bg-lab-primary hover:text-white"
        >
          <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
          Measure Standard Rings (n = 2..16)
        </button>
      </div>
    </div>
  )
}
