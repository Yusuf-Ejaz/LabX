import { FastForward, Flame, Pause, PlusCircle, RotateCcw, Snowflake } from 'lucide-react'
import { KnobSlider } from '../../../components/ui/KnobSlider'
import type { ThermalAction } from '../physics/energyGapModel'
import { CHAMBER_SPEC, SEMICONDUCTOR_PRESETS } from '../physics/energyGapPresets'

interface EnergyGapControlsProps {
  temperatureC: number
  materialId: 'ge' | 'si' | 'custom'
  energyGapEv: number
  rRefOhm: number
  biasVoltageV: number
  thermalAction: ThermalAction
  isFreeMode: boolean
  onTemperatureChange: (t: number) => void
  onSelectPreset: (presetId: 'ge' | 'si') => void
  onEnergyGapChange: (eg: number) => void
  onRRefChange: (r: number) => void
  onBiasVoltageChange: (v: number) => void
  onStartHeating: () => void
  onStartCooling: () => void
  onStopThermal: () => void
  onRecordReading: () => void
  onRunSweep: () => void
  onReset: () => void
}

export function EnergyGapControls({
  temperatureC,
  materialId,
  energyGapEv,
  rRefOhm,
  biasVoltageV,
  thermalAction,
  isFreeMode,
  onTemperatureChange,
  onSelectPreset,
  onEnergyGapChange,
  onRRefChange,
  onBiasVoltageChange,
  onStartHeating,
  onStartCooling,
  onStopThermal,
  onRecordReading,
  onRunSweep,
  onReset,
}: EnergyGapControlsProps) {
  return (
    <div className="space-y-4 rounded-xl border border-rule bg-panel p-4 shadow-xs">
      <div className="flex items-center justify-between border-b border-rule pb-2.5">
        <h2 className="text-sm font-bold text-ink">Chamber &amp; Circuit Controls</h2>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold text-ink-muted hover:bg-panel-subtle hover:text-ink"
          aria-label="Reset energy gap experiment"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          Reset
        </button>
      </div>

      {/* Live Heating / Cooling */}
      <div className="space-y-2">
        <span className="block text-xs font-bold text-ink">Heating Chamber Control</span>
        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={onStartHeating}
            aria-pressed={thermalAction === 'heating'}
            className={`inline-flex items-center justify-center gap-1 rounded-lg border px-2 py-2 text-[11px] font-bold transition ${
              thermalAction === 'heating'
                ? 'border-orange-600 bg-orange-600 text-white'
                : 'border-orange-200 bg-orange-50 text-orange-800 hover:bg-orange-600 hover:text-white'
            }`}
          >
            <Flame className="h-3.5 w-3.5" aria-hidden="true" />
            Heat
          </button>
          <button
            type="button"
            onClick={onStartCooling}
            aria-pressed={thermalAction === 'cooling'}
            className={`inline-flex items-center justify-center gap-1 rounded-lg border px-2 py-2 text-[11px] font-bold transition ${
              thermalAction === 'cooling'
                ? 'border-sky-600 bg-sky-600 text-white'
                : 'border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-600 hover:text-white'
            }`}
          >
            <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
            Cool
          </button>
          <button
            type="button"
            onClick={onStopThermal}
            aria-pressed={thermalAction === 'idle'}
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-rule bg-panel-subtle px-2 py-2 text-[11px] font-bold text-ink hover:border-rule-strong"
          >
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            Stop
          </button>
        </div>
      </div>

      {/* Temperature Slider */}
      <div className="rounded-lg border border-rule bg-panel-subtle p-3">
        <KnobSlider
          id="chamber-temp-slider"
          label="Oil-Bath Temperature (T)"
          value={temperatureC}
          min={CHAMBER_SPEC.minTempC}
          max={CHAMBER_SPEC.maxTempC}
          step={1}
          fineStep={0.5}
          unit="°C"
          accentColor="#ea580c"
          description={`${(temperatureC + 273.15).toFixed(2)} K · Range 30–120 °C`}
          onChange={onTemperatureChange}
        />
      </div>

      {/* Semiconductor Material */}
      <div className="space-y-2 rounded-lg border border-rule bg-panel-subtle p-3">
        <label htmlFor="semiconductor-material-select" className="block text-xs font-bold text-ink">
          Semiconductor Sample
        </label>
        <select
          id="semiconductor-material-select"
          value={materialId}
          onChange={(e) => {
            const val = e.target.value
            if (val === 'ge' || val === 'si') onSelectPreset(val)
          }}
          className="w-full rounded-lg border border-rule bg-panel px-2.5 py-2 font-mono text-xs font-semibold text-ink"
        >
          {SEMICONDUCTOR_PRESETS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.shortLabel}
            </option>
          ))}
          {materialId === 'custom' && (
            <option value="custom">
              Custom (Eg={energyGapEv.toFixed(2)} eV · R₃₀₀={rRefOhm} Ω)
            </option>
          )}
        </select>

        {isFreeMode && (
          <div className="space-y-2.5 pt-2">
            <KnobSlider
              id="energy-gap-param-slider"
              label="Model Energy Gap (Eg)"
              value={energyGapEv}
              min={0.3}
              max={1.5}
              step={0.01}
              fineStep={0.01}
              unit="eV"
              onChange={onEnergyGapChange}
            />
            <KnobSlider
              id="sample-rref-slider"
              label="Sample R₃₀₀ (at 300 K)"
              value={rRefOhm}
              min={200}
              max={50000}
              step={200}
              fineStep={100}
              unit="Ω"
              onChange={onRRefChange}
            />
            <KnobSlider
              id="supply-bias-slider"
              label="DC Supply Bias (V)"
              value={biasVoltageV}
              min={CHAMBER_SPEC.minBiasV}
              max={CHAMBER_SPEC.maxBiasV}
              step={0.1}
              fineStep={0.05}
              unit="V"
              onChange={onBiasVoltageChange}
            />
          </div>
        )}
      </div>

      {/* Record Buttons */}
      <div className="space-y-2 pt-1">
        <button
          type="button"
          onClick={onRecordReading}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-lab-primary px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-lab-primary-hover"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          Record Reading ({temperatureC.toFixed(1)} °C)
        </button>

        <button
          type="button"
          onClick={onRunSweep}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-orange-200 bg-orange-50 px-3 py-2 text-xs font-semibold text-orange-800 transition hover:bg-orange-600 hover:text-white"
        >
          <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
          Run Sweep 30→120 °C (10 pts)
        </button>
      </div>
    </div>
  )
}
