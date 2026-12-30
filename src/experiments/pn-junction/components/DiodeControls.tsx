import { PlusCircle, RotateCcw, FastForward, Thermometer } from 'lucide-react'
import { KnobSlider } from '../../../components/ui/KnobSlider'
import {
  STANDARD_SERIES_RESISTORS,
  type BiasMode,
  type DiodeMaterialId,
} from '../physics/diodePresets'

interface DiodeControlsProps {
  bias: BiasMode
  diodeId: DiodeMaterialId
  supplyMagnitudeV: number
  seriesResistanceOhm: number
  temperatureC: number
  isFreeMode: boolean
  alreadyRecordedCurrentPoint: boolean
  onBiasChange: (bias: BiasMode) => void
  onDiodeChange: (id: DiodeMaterialId) => void
  onSupplyChange: (v: number) => void
  onResistorChange: (r: number) => void
  onTemperatureChange: (t: number) => void
  onRecordReading: () => void
  onRunSweep: () => void
  onResetSupply: () => void
}

export function DiodeControls({
  bias,
  diodeId,
  supplyMagnitudeV,
  seriesResistanceOhm,
  temperatureC,
  isFreeMode,
  alreadyRecordedCurrentPoint,
  onBiasChange,
  onDiodeChange,
  onSupplyChange,
  onResistorChange,
  onTemperatureChange,
  onRecordReading,
  onRunSweep,
  onResetSupply,
}: DiodeControlsProps) {
  const isForward = bias === 'forward'

  return (
    <div className="space-y-4 rounded-xl border border-rule bg-panel p-4 shadow-xs">
      <div className="flex items-center justify-between border-b border-rule pb-2.5">
        <h2 className="text-sm font-bold text-ink">Benchtop Controls</h2>
        <button
          type="button"
          onClick={onResetSupply}
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold text-ink-muted hover:bg-panel-subtle hover:text-ink"
          aria-label="Zero power supply voltage"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          Zero Vs
        </button>
      </div>

      {/* Bias Selection */}
      <div>
        <span className="mb-1.5 block text-xs font-bold text-ink">Bias Configuration</span>
        <div
          role="group"
          aria-label="Diode bias configuration"
          className="grid grid-cols-2 gap-1.5 rounded-lg border border-rule bg-panel-subtle p-1"
        >
          <button
            type="button"
            onClick={() => onBiasChange('forward')}
            aria-pressed={isForward}
            className={`rounded-md py-2 text-xs font-bold transition ${
              isForward
                ? 'bg-lead-pos text-white shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Forward Bias (mA)
          </button>
          <button
            type="button"
            onClick={() => onBiasChange('reverse')}
            aria-pressed={!isForward}
            className={`rounded-md py-2 text-xs font-bold transition ${
              !isForward
                ? 'bg-lead-neg text-white shadow-xs'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Reverse Bias (µA)
          </button>
        </div>
      </div>

      {/* Diode Material Selection */}
      <div>
        <span className="mb-1.5 block text-xs font-bold text-ink">Semiconductor Diode</span>
        <div
          role="group"
          aria-label="Semiconductor diode material"
          className="grid grid-cols-2 gap-1.5"
        >
          <button
            type="button"
            onClick={() => onDiodeChange('silicon')}
            aria-pressed={diodeId === 'silicon'}
            className={`rounded-lg border px-2.5 py-2 text-left transition ${
              diodeId === 'silicon'
                ? 'border-lab-primary bg-lab-primary-soft text-lab-primary'
                : 'border-rule bg-panel text-ink-muted hover:border-rule-strong hover:text-ink'
            }`}
          >
            <div className="text-xs font-bold">Silicon (Si)</div>
            <div className="font-mono text-[10px] opacity-80">1N4007 · Vk ≈ 0.65 V</div>
          </button>
          <button
            type="button"
            onClick={() => onDiodeChange('germanium')}
            aria-pressed={diodeId === 'germanium'}
            className={`rounded-lg border px-2.5 py-2 text-left transition ${
              diodeId === 'germanium'
                ? 'border-lab-primary bg-lab-primary-soft text-lab-primary'
                : 'border-rule bg-panel text-ink-muted hover:border-rule-strong hover:text-ink'
            }`}
          >
            <div className="text-xs font-bold">Germanium (Ge)</div>
            <div className="font-mono text-[10px] opacity-80">OA79 · Vk ≈ 0.25 V</div>
          </button>
        </div>
      </div>

      {/* Supply Voltage Dial */}
      <div className="rounded-lg border border-rule bg-panel-subtle p-3">
        <KnobSlider
          id="supply-voltage-slider"
          label={isForward ? 'DC Supply Voltage (+Vs)' : 'Reverse Supply Magnitude (|Vs|)'}
          value={supplyMagnitudeV}
          min={0}
          max={isForward ? 5 : 25}
          step={isForward ? 0.1 : 1}
          fineStep={isForward ? 0.02 : 0.2}
          unit="V"
          accentColor={isForward ? '#c23b2b' : '#243647'}
          description={isForward ? 'Step: 0.02 V fine' : 'Step: 0.2 V fine'}
          onChange={onSupplyChange}
        />
      </div>

      {/* Series Resistor Selector */}
      <div>
        <label htmlFor="series-resistor-select" className="mb-1.5 block text-xs font-bold text-ink">
          Series Resistor (Rₛ)
        </label>
        <select
          id="series-resistor-select"
          value={seriesResistanceOhm}
          onChange={(e) => onResistorChange(Number(e.target.value))}
          className="w-full rounded-lg border border-rule bg-panel px-3 py-2 font-mono text-xs font-semibold text-ink focus:border-lab-primary focus:outline-2 focus:outline-lab-primary/20"
        >
          {STANDARD_SERIES_RESISTORS.map((r) => (
            <option key={r.valueOhm} value={r.valueOhm}>
              {r.label} ({r.colorBands.slice(0, 3).join('-')} · ±5%)
            </option>
          ))}
        </select>
      </div>

      {/* Junction Temperature Control (fully adjustable in Free mode, ambient readout in Guided) */}
      <div className="rounded-lg border border-rule bg-panel-subtle p-3">
        <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-ink-muted">
          <Thermometer className="h-3.5 w-3.5 text-lab-primary" aria-hidden="true" />
          {isFreeMode
            ? 'Junction Temperature (Free Mode Exploration)'
            : 'Room Ambient Temperature (switch to Free Mode to vary)'}
        </div>
        <KnobSlider
          id="temperature-slider"
          label="Temperature (T)"
          value={temperatureC}
          min={15}
          max={55}
          step={1}
          unit="°C"
          disabled={!isFreeMode}
          description={`${(temperatureC + 273.15).toFixed(2)} K`}
          onChange={onTemperatureChange}
        />
      </div>

      {/* Record Action Buttons */}
      <div className="space-y-2 pt-1">
        <button
          type="button"
          onClick={onRecordReading}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-lab-primary px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-lab-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lab-primary"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          {alreadyRecordedCurrentPoint ? 'Update / Re-record Point' : 'Record Reading to Table'}
        </button>

        <button
          type="button"
          onClick={onRunSweep}
          title="Deterministically steps the DC supply across standard syllabus intervals using the exact Shockley solver"
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-lab-primary-border bg-lab-primary-soft px-3 py-2 text-xs font-semibold text-lab-primary transition hover:bg-lab-primary hover:text-white"
        >
          <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
          Run Deterministic {isForward ? 'Forward' : 'Reverse'} Sweep
        </button>
      </div>
    </div>
  )
}
