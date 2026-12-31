import { Crosshair, FastForward, PlusCircle, RotateCcw } from 'lucide-react'
import { KnobSlider } from '../../../components/ui/KnobSlider'
import { OPTICAL_SOLUTION_PRESETS, POLARIMETER_SPEC } from '../physics/polarimeterPresets'

interface PolarimeterControlsProps {
  solutionId: 'sucrose' | 'glucose' | 'fructose' | 'custom'
  concentrationGPerCm3: number
  tubeLengthCm: number
  waterZeroDeg: number
  analyzerAngleDeg: number
  specificRotation: number
  expectedMatchDeg: number
  isMatched: boolean
  isFreeMode: boolean
  onSelectPreset: (id: 'sucrose' | 'glucose' | 'fructose') => void
  onConcentrationChange: (c: number) => void
  onAnalyzerChange: (deg: number) => void
  onSnapToMatch: () => void
  onTubeLengthChange: (cm: number) => void
  onWaterZeroChange: (deg: number) => void
  onSpecificRotationChange: (s: number) => void
  onRecordReading: () => void
  onRunSweep: () => void
  onReset: () => void
}

export function PolarimeterControls({
  solutionId,
  concentrationGPerCm3,
  tubeLengthCm,
  waterZeroDeg,
  analyzerAngleDeg,
  specificRotation,
  expectedMatchDeg,
  isMatched,
  isFreeMode,
  onSelectPreset,
  onConcentrationChange,
  onAnalyzerChange,
  onSnapToMatch,
  onTubeLengthChange,
  onWaterZeroChange,
  onSpecificRotationChange,
  onRecordReading,
  onRunSweep,
  onReset,
}: PolarimeterControlsProps) {
  return (
    <div className="space-y-4 rounded-xl border border-rule bg-panel p-4 shadow-xs">
      <div className="flex items-center justify-between border-b border-rule pb-2.5">
        <h2 className="text-sm font-bold text-ink">Polarimeter Controls</h2>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold text-ink-muted hover:bg-panel-subtle hover:text-ink"
          aria-label="Reset polarimeter experiment"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          Reset
        </button>
      </div>

      {/* Solution Preset */}
      <div className="space-y-2 rounded-lg border border-rule bg-panel-subtle p-3">
        <label htmlFor="polarimeter-solution-select" className="block text-xs font-bold text-ink">
          Optically Active Solution
        </label>
        <select
          id="polarimeter-solution-select"
          value={solutionId}
          onChange={(e) => {
            const v = e.target.value
            if (v === 'sucrose' || v === 'glucose' || v === 'fructose') onSelectPreset(v)
          }}
          className="w-full rounded-lg border border-rule bg-panel px-2.5 py-2 font-mono text-xs font-semibold text-ink"
        >
          {OPTICAL_SOLUTION_PRESETS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.shortLabel}
            </option>
          ))}
          {solutionId === 'custom' && (
            <option value="custom">Custom (S = {specificRotation.toFixed(1)}°)</option>
          )}
        </select>
      </div>

      {/* Concentration */}
      <div className="rounded-lg border border-rule bg-panel-subtle p-3">
        <KnobSlider
          id="polarimeter-conc-slider"
          label="Solution Concentration (c)"
          value={concentrationGPerCm3}
          min={POLARIMETER_SPEC.minConcentrationGPerCm3}
          max={POLARIMETER_SPEC.maxConcentrationGPerCm3}
          step={0.05}
          fineStep={0.01}
          unit="g/cm³"
          description={concentrationGPerCm3 === 0 ? 'Distilled water (zero reference)' : `${(concentrationGPerCm3 * 100).toFixed(1)} g in 100 mL`}
          onChange={onConcentrationChange}
        />
      </div>

      {/* Analyzer Scale Rotation */}
      <div className="space-y-2.5 rounded-lg border border-rule bg-panel-subtle p-3">
        <KnobSlider
          id="polarimeter-analyzer-slider"
          label="Analyzer Scale Angle (φ)"
          value={analyzerAngleDeg}
          min={POLARIMETER_SPEC.minAnalyzerDeg}
          max={POLARIMETER_SPEC.maxAnalyzerDeg}
          step={0.5}
          fineStep={0.1}
          unit="°"
          accentColor={isMatched ? '#059669' : '#d97706'}
          description={`Water zero θ₀ = ${waterZeroDeg.toFixed(1)}° · Match ≈ ${expectedMatchDeg.toFixed(1)}°`}
          onChange={onAnalyzerChange}
        />
        <button
          type="button"
          onClick={onSnapToMatch}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-600 hover:text-white"
        >
          <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
          Align to Equal Darkness ({expectedMatchDeg.toFixed(1)}°)
        </button>
      </div>

      {isFreeMode && (
        <div className="space-y-2.5 rounded-lg border border-rule bg-panel-subtle p-3">
          <p className="text-[11px] font-bold text-ink">Free Mode Parameters</p>
          <KnobSlider
            id="polarimeter-tube-slider"
            label="Tube Length (l)"
            value={tubeLengthCm}
            min={POLARIMETER_SPEC.minTubeLengthCm}
            max={POLARIMETER_SPEC.maxTubeLengthCm}
            step={5}
            fineStep={1}
            unit="cm"
            description={`${(tubeLengthCm / 10).toFixed(2)} dm`}
            onChange={onTubeLengthChange}
          />
          <KnobSlider
            id="polarimeter-zero-slider"
            label="Water Zero Reading (θ₀)"
            value={waterZeroDeg}
            min={-10}
            max={20}
            step={1}
            fineStep={0.1}
            unit="°"
            onChange={onWaterZeroChange}
          />
          <KnobSlider
            id="polarimeter-s-slider"
            label="Model Specific Rotation (S)"
            value={specificRotation}
            min={-120}
            max={120}
            step={1}
            fineStep={0.5}
            unit="°"
            onChange={onSpecificRotationChange}
          />
        </div>
      )}

      {/* Record Controls */}
      <div className="space-y-2 pt-1">
        <button
          type="button"
          onClick={onRecordReading}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-lab-primary px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-lab-primary-hover"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          Record Reading (c = {concentrationGPerCm3.toFixed(2)} g/cm³)
        </button>
        <button
          type="button"
          onClick={onRunSweep}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-lab-primary-border bg-lab-primary-soft px-3 py-2 text-xs font-semibold text-lab-primary transition hover:bg-lab-primary hover:text-white"
        >
          <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
          Run 6-Point Conc. Sweep (0→0.25 g/cm³)
        </button>
      </div>
    </div>
  )
}
