import { Crosshair, FastForward, PlusCircle, RotateCcw } from 'lucide-react'
import { KnobSlider } from '../../../components/ui/KnobSlider'
import {
  LIGHT_SOURCES,
  PHOTOCATHODE_PRESETS,
  PHOTOCELL_METER_SPEC,
  type LightColourId,
} from '../physics/photoelectricPresets'

interface PhotocellControlsProps {
  colourId: LightColourId
  workFunctionEv: number
  appliedVoltageV: number
  intensityPct: number
  stoppingPotentialV: number
  isAboveThreshold: boolean
  isFreeMode: boolean
  onSelectColour: (id: LightColourId) => void
  onWorkFunctionChange: (phiEv: number) => void
  onVoltageChange: (v: number) => void
  onIntensityChange: (pct: number) => void
  onFindStoppingPotential: () => void
  onRecordCurrent: () => void
  onRunAllFour: () => void
  onResetDefaults: () => void
}

export function PhotocellControls({
  colourId,
  workFunctionEv,
  appliedVoltageV,
  intensityPct,
  stoppingPotentialV,
  isAboveThreshold,
  isFreeMode,
  onSelectColour,
  onWorkFunctionChange,
  onVoltageChange,
  onIntensityChange,
  onFindStoppingPotential,
  onRecordCurrent,
  onRunAllFour,
  onResetDefaults,
}: PhotocellControlsProps) {
  return (
    <div className="space-y-4 rounded-xl border border-rule bg-panel p-4 shadow-xs">
      <div className="flex items-center justify-between border-b border-rule pb-2.5">
        <h2 className="text-sm font-bold text-ink">Photocell Controls</h2>
        <button
          type="button"
          onClick={onResetDefaults}
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold text-ink-muted hover:bg-panel-subtle hover:text-ink"
          aria-label="Reset photocell controls"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          Reset
        </button>
      </div>

      {/* Four Exact Light Sources */}
      <div>
        <span className="mb-1.5 block text-xs font-bold text-ink">Incident Light Colour &amp; Frequency</span>
        <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Select light colour">
          {LIGHT_SOURCES.map((src) => {
            const active = src.id === colourId
            return (
              <button
                key={src.id}
                type="button"
                onClick={() => onSelectColour(src.id)}
                aria-pressed={active}
                className={`rounded-lg border px-2.5 py-2 text-left transition ${
                  active
                    ? 'border-lab-primary bg-lab-primary-soft text-lab-primary shadow-xs'
                    : 'border-rule bg-panel text-ink-muted hover:border-rule-strong hover:text-ink'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: src.colorHex }}
                    aria-hidden="true"
                  />
                  {src.label}
                </div>
                <div className="mt-0.5 font-mono text-[10px] opacity-85">
                  {(src.frequencyHz / 1e14).toFixed(src.id === 'blue' ? 3 : 2)}×10¹⁴ Hz
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Applied Retarding / Accelerating Voltage */}
      <div className="space-y-2.5 rounded-lg border border-rule bg-panel-subtle p-3">
        <KnobSlider
          id="collector-voltage-slider"
          label="Collector Voltage (V)"
          value={appliedVoltageV}
          min={PHOTOCELL_METER_SPEC.voltmeterMinV}
          max={PHOTOCELL_METER_SPEC.voltmeterMaxV}
          step={0.05}
          fineStep={PHOTOCELL_METER_SPEC.voltmeterResolutionV}
          unit="V"
          accentColor="#2563eb"
          description="Negative = retarding"
          onChange={onVoltageChange}
        />

        <button
          type="button"
          onClick={onFindStoppingPotential}
          disabled={!isAboveThreshold}
          className="flex w-full items-center justify-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-800 transition hover:bg-blue-600 hover:text-white disabled:opacity-40"
        >
          <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
          Set to Stopping Potential (−{stoppingPotentialV.toFixed(2)} V)
        </button>
      </div>

      {/* Relative Light Intensity */}
      <div className="rounded-lg border border-rule bg-panel-subtle p-3">
        <KnobSlider
          id="light-intensity-slider"
          label="Light Intensity (Relative)"
          value={intensityPct}
          min={20}
          max={100}
          step={5}
          unit="%"
          accentColor="#d97706"
          description="Changes I, NOT Vs"
          onChange={onIntensityChange}
        />
      </div>

      {/* Photocathode Material (Free Mode unlocks testing higher work function & cutoff) */}
      <div className="space-y-1.5">
        <label htmlFor="cathode-preset-select" className="block text-xs font-bold text-ink">
          Photocathode Material (φ)
        </label>
        <select
          id="cathode-preset-select"
          value={
            PHOTOCATHODE_PRESETS.find((p) => Math.abs(p.workFunctionEv - workFunctionEv) < 0.01)?.id ??
            'cesium-oxide'
          }
          disabled={!isFreeMode}
          onChange={(e) => {
            const preset = PHOTOCATHODE_PRESETS.find((p) => p.id === e.target.value)
            if (preset) onWorkFunctionChange(preset.workFunctionEv)
          }}
          className="w-full rounded-lg border border-rule bg-panel px-3 py-2 font-mono text-xs font-semibold text-ink disabled:opacity-60"
        >
          {PHOTOCATHODE_PRESETS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.shortLabel}
            </option>
          ))}
        </select>
        <p className="text-[10px] text-ink-soft">
          {isFreeMode
            ? 'Free mode: switch cathodes to observe threshold cutoff.'
            : 'Assumed lab photocathode φ = 1.65 eV (Free Mode lets you switch cathodes).'}
        </p>
      </div>

      {/* Record Buttons */}
      <div className="space-y-2 pt-1">
        <button
          type="button"
          onClick={onRecordCurrent}
          disabled={!isAboveThreshold}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-lab-primary px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-lab-primary-hover disabled:opacity-45"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          Record Stopping Potential (Simulated)
        </button>

        <button
          type="button"
          onClick={onRunAllFour}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-lab-primary-border bg-lab-primary-soft px-3 py-2 text-xs font-semibold text-lab-primary transition hover:bg-lab-primary hover:text-white"
        >
          <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
          Record All 4 Colours (Blue–Red)
        </button>
      </div>
    </div>
  )
}
