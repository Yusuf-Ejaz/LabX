import { FastForward, Flame, Pause, PlusCircle, RotateCcw, Snowflake } from 'lucide-react'
import { KnobSlider } from '../../../components/ui/KnobSlider'
import type { ThermalPhase } from '../physics/thermistorModel'
import { THERMISTOR_PRESETS, WATER_BATH_SPEC } from '../physics/thermistorPresets'
import type { ThermalAction } from './WaterBathDiagram'

interface ThermistorControlsProps {
  temperatureC: number
  r0Ohm: number
  betaKelvin: number
  thermalAction: ThermalAction
  activePhase: ThermalPhase
  isFreeMode: boolean
  onTemperatureChange: (t: number) => void
  onSelectPreset: (r0: number, beta: number) => void
  onR0Change: (r0: number) => void
  onBetaChange: (beta: number) => void
  onStartHeating: () => void
  onStartCooling: () => void
  onStopThermal: () => void
  onPhaseChange: (phase: ThermalPhase) => void
  onRecordReading: () => void
  onRunHeatingSweep: () => void
  onRunCoolingSweep: () => void
  onReset: () => void
}

export function ThermistorControls({
  temperatureC,
  r0Ohm,
  betaKelvin,
  thermalAction,
  activePhase,
  isFreeMode,
  onTemperatureChange,
  onSelectPreset,
  onR0Change,
  onBetaChange,
  onStartHeating,
  onStartCooling,
  onStopThermal,
  onPhaseChange,
  onRecordReading,
  onRunHeatingSweep,
  onRunCoolingSweep,
  onReset,
}: ThermistorControlsProps) {
  return (
    <div className="space-y-4 rounded-xl border border-rule bg-panel p-4 shadow-xs">
      <div className="flex items-center justify-between border-b border-rule pb-2.5">
        <h2 className="text-sm font-bold text-ink">Water-Bath Controls</h2>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold text-ink-muted hover:bg-panel-subtle hover:text-ink"
          aria-label="Reset thermistor experiment"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          Reset
        </button>
      </div>

      {/* Live Heating / Cooling Simulation Controls */}
      <div className="space-y-2">
        <span className="block text-xs font-bold text-ink">Thermal Cycle Control</span>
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
          id="bath-temp-slider"
          label="Water-Bath Temperature (T)"
          value={temperatureC}
          min={WATER_BATH_SPEC.minTempC}
          max={WATER_BATH_SPEC.maxTempC}
          step={1}
          fineStep={0.5}
          unit="°C"
          accentColor="#ea580c"
          description={`${(temperatureC + 273.15).toFixed(2)} K (safe < 85 °C)`}
          onChange={onTemperatureChange}
        />
      </div>

      {/* Recording Phase Tag */}
      <div>
        <span className="mb-1.5 block text-xs font-bold text-ink">Tag Recorded Readings As</span>
        <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Thermal reading phase">
          <button
            type="button"
            onClick={() => onPhaseChange('heating')}
            aria-pressed={activePhase === 'heating'}
            className={`rounded-md border py-1.5 text-xs font-bold transition ${
              activePhase === 'heating'
                ? 'border-orange-600 bg-orange-600 text-white'
                : 'border-rule bg-panel text-ink-muted hover:text-ink'
            }`}
          >
            Heating
          </button>
          <button
            type="button"
            onClick={() => onPhaseChange('cooling')}
            aria-pressed={activePhase === 'cooling'}
            className={`rounded-md border py-1.5 text-xs font-bold transition ${
              activePhase === 'cooling'
                ? 'border-sky-600 bg-sky-600 text-white'
                : 'border-rule bg-panel text-ink-muted hover:text-ink'
            }`}
          >
            Cooling
          </button>
        </div>
      </div>

      {/* Thermistor Preset & Free Mode Parameters */}
      <div className="space-y-2 rounded-lg border border-rule bg-panel-subtle p-3">
        <label htmlFor="thermistor-preset-select" className="block text-xs font-bold text-ink">
          NTC Thermistor Model
        </label>
        <select
          id="thermistor-preset-select"
          value={
            THERMISTOR_PRESETS.find((p) => p.r0Ohm === r0Ohm && p.betaKelvin === betaKelvin)?.id ??
            'custom'
          }
          onChange={(e) => {
            const p = THERMISTOR_PRESETS.find((x) => x.id === e.target.value)
            if (p) onSelectPreset(p.r0Ohm, p.betaKelvin)
          }}
          className="w-full rounded-lg border border-rule bg-panel px-2.5 py-2 font-mono text-xs font-semibold text-ink"
        >
          {THERMISTOR_PRESETS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.shortLabel}
            </option>
          ))}
          {!THERMISTOR_PRESETS.some((p) => p.r0Ohm === r0Ohm && p.betaKelvin === betaKelvin) && (
            <option value="custom">Custom ({r0Ohm} Ω · β={betaKelvin} K)</option>
          )}
        </select>

        {isFreeMode && (
          <div className="space-y-2.5 pt-2">
            <KnobSlider
              id="thermistor-r0-slider"
              label="Reference R₀ (at 25 °C)"
              value={r0Ohm}
              min={500}
              max={20000}
              step={100}
              fineStep={100}
              unit="Ω"
              onChange={onR0Change}
            />
            <KnobSlider
              id="thermistor-beta-slider"
              label="Material Constant (β)"
              value={betaKelvin}
              min={2500}
              max={4500}
              step={50}
              fineStep={10}
              unit="K"
              onChange={onBetaChange}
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
          Record {activePhase === 'heating' ? 'Heating' : 'Cooling'} Reading ({temperatureC.toFixed(1)} °C)
        </button>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={onRunHeatingSweep}
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-orange-200 bg-orange-50 px-2 py-2 text-[11px] font-semibold text-orange-800 transition hover:bg-orange-600 hover:text-white"
          >
            <FastForward className="h-3 w-3" aria-hidden="true" />
            Heat 25→85°C
          </button>
          <button
            type="button"
            onClick={onRunCoolingSweep}
            className="inline-flex items-center justify-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-2 py-2 text-[11px] font-semibold text-sky-800 transition hover:bg-sky-600 hover:text-white"
          >
            <FastForward className="h-3 w-3" aria-hidden="true" />
            Cool 85→25°C
          </button>
        </div>
      </div>
    </div>
  )
}
