import { FastForward, PlusCircle, RotateCcw } from 'lucide-react'
import { KnobSlider } from '../../../components/ui/KnobSlider'
import { FIBRE_PRESETS, LASER_PRESETS, RULER_SPEC } from '../physics/fibrePresets'

interface FibreControlsProps {
  coreIndex: number
  claddingIndex: number
  launchAngleDeg: number
  screenDistanceMm: number
  wavelengthNm: number
  isFreeMode: boolean
  acceptanceAngleDeg: number
  onSelectPreset: (core: number, cladding: number) => void
  onCoreIndexChange: (n1: number) => void
  onCladdingIndexChange: (n2: number) => void
  onLaunchAngleChange: (deg: number) => void
  onDistanceChange: (mm: number) => void
  onLaserChange: (nm: number) => void
  onRecordSimulated: () => void
  onRunSweep: () => void
  onResetDefaults: () => void
}

export function FibreControls({
  coreIndex,
  claddingIndex,
  launchAngleDeg,
  screenDistanceMm,
  wavelengthNm,
  isFreeMode,
  acceptanceAngleDeg,
  onSelectPreset,
  onCoreIndexChange,
  onCladdingIndexChange,
  onLaunchAngleChange,
  onDistanceChange,
  onLaserChange,
  onRecordSimulated,
  onRunSweep,
  onResetDefaults,
}: FibreControlsProps) {
  return (
    <div className="space-y-4 rounded-xl border border-rule bg-panel p-4 shadow-xs">
      <div className="flex items-center justify-between border-b border-rule pb-2.5">
        <h2 className="text-sm font-bold text-ink">Fibre Bench Controls</h2>
        <button
          type="button"
          onClick={onResetDefaults}
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold text-ink-muted hover:bg-panel-subtle hover:text-ink"
          aria-label="Reset optical fibre parameters"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          Reset
        </button>
      </div>

      {/* Laser Diode Source */}
      <div>
        <span className="mb-1.5 block text-xs font-bold text-ink">Laser Diode Source</span>
        <div className="grid grid-cols-2 gap-1.5">
          {LASER_PRESETS.map((laser) => {
            const active = Math.abs(wavelengthNm - laser.wavelengthNm) < 1
            return (
              <button
                key={laser.id}
                type="button"
                onClick={() => onLaserChange(laser.wavelengthNm)}
                aria-pressed={active}
                className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-left text-[11px] font-semibold transition ${
                  active
                    ? 'border-lab-primary bg-lab-primary-soft text-lab-primary'
                    : 'border-rule bg-panel text-ink-muted hover:border-rule-strong hover:text-ink'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: laser.colorHex }}
                  aria-hidden="true"
                />
                <span className="truncate">{laser.wavelengthNm} nm</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Fibre Presets */}
      <div>
        <span className="mb-1.5 block text-xs font-bold text-ink">Step-Index Fibre Type</span>
        <div className="grid grid-cols-2 gap-1.5">
          {FIBRE_PRESETS.map((preset) => {
            const active =
              Math.abs(coreIndex - preset.coreIndex) < 0.001 &&
              Math.abs(claddingIndex - preset.claddingIndex) < 0.001
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset.coreIndex, preset.claddingIndex)}
                aria-pressed={active}
                className={`rounded-lg border px-2 py-1.5 text-left transition ${
                  active
                    ? 'border-lab-primary bg-lab-primary-soft text-lab-primary'
                    : 'border-rule bg-panel text-ink-muted hover:border-rule-strong hover:text-ink'
                }`}
              >
                <div className="truncate text-[11px] font-bold">{preset.shortLabel}</div>
                <div className="font-mono text-[10px] opacity-80">
                  {preset.coreIndex.toFixed(3)}/{preset.claddingIndex.toFixed(3)}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Launch Angle & Screen Distance */}
      <div className="space-y-3 rounded-lg border border-rule bg-panel-subtle p-3">
        <KnobSlider
          id="launch-angle-slider"
          label="Laser Launch Angle (θ_in)"
          value={launchAngleDeg}
          min={0}
          max={45}
          step={1}
          fineStep={0.5}
          unit="°"
          accentColor="#dc2626"
          description={`θₐ = ${acceptanceAngleDeg.toFixed(1)}°`}
          onChange={onLaunchAngleChange}
        />

        <KnobSlider
          id="screen-distance-slider"
          label="Screen Distance (L)"
          value={screenDistanceMm}
          min={RULER_SPEC.minDistanceMm}
          max={RULER_SPEC.maxDistanceMm}
          step={1}
          fineStep={RULER_SPEC.distanceLeastCountMm}
          unit="mm"
          description="Ruler LC = 0.5 mm"
          onChange={onDistanceChange}
        />
      </div>

      {/* Core & Cladding Indices (Free Mode exploration) */}
      <div className="space-y-3 rounded-lg border border-rule bg-panel-subtle p-3">
        <p className="text-[11px] font-semibold text-ink-muted">
          {isFreeMode
            ? 'Refractive Indices (Free Mode Active)'
            : 'Refractive Indices (switch to Free Mode to tune freely)'}
        </p>
        <KnobSlider
          id="core-index-slider"
          label="Core Index (n₁)"
          value={coreIndex}
          min={1.45}
          max={1.6}
          step={0.005}
          fineStep={0.001}
          unit=""
          disabled={!isFreeMode}
          description="Must satisfy n₁ > n₂"
          onChange={(v) => {
            onCoreIndexChange(v)
            if (claddingIndex >= v - 0.005) {
              onCladdingIndexChange(Number((v - 0.01).toFixed(3)))
            }
          }}
        />
        <KnobSlider
          id="cladding-index-slider"
          label="Cladding Index (n₂)"
          value={claddingIndex}
          min={1.35}
          max={Math.max(1.36, Number((coreIndex - 0.005).toFixed(3)))}
          step={0.005}
          fineStep={0.001}
          unit=""
          disabled={!isFreeMode}
          description="Cladding < Core"
          onChange={onCladdingIndexChange}
        />
      </div>

      {/* Record Action Buttons */}
      <div className="space-y-2 pt-1">
        <button
          type="button"
          onClick={onRecordSimulated}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-lab-primary px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-lab-primary-hover"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          Record Simulated Reading (L={screenDistanceMm.toFixed(1)} mm)
        </button>

        <button
          type="button"
          onClick={onRunSweep}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-lab-primary-border bg-lab-primary-soft px-3 py-2 text-xs font-semibold text-lab-primary transition hover:bg-lab-primary hover:text-white"
        >
          <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
          Run Simulated Sweep (L = 15..50 mm)
        </button>
      </div>
    </div>
  )
}
