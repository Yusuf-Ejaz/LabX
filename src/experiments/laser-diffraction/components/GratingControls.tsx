import { FastForward, PlusCircle, Power, RotateCcw } from 'lucide-react'
import { KnobSlider } from '../../../components/ui/KnobSlider'
import {
  GRATING_DENSITY_PRESETS,
  GRATING_LASER_PRESETS,
  SCALE_SPEC,
} from '../physics/gratingPresets'

interface GratingControlsProps {
  laserOn: boolean
  wavelengthNm: number
  linesPerInch: number
  screenDistanceCm: number
  selectedOrder: number
  maxOrder: number
  isFreeMode: boolean
  onToggleLaser: () => void
  onWavelengthChange: (nm: number) => void
  onLinesPerInchChange: (n: number) => void
  onDistanceChange: (d: number) => void
  onOrderChange: (order: number) => void
  onRecordSelected: () => void
  onRecordAllOrders: () => void
  onResetDefaults: () => void
}

export function GratingControls({
  laserOn,
  wavelengthNm,
  linesPerInch,
  screenDistanceCm,
  selectedOrder,
  maxOrder,
  isFreeMode,
  onToggleLaser,
  onWavelengthChange,
  onLinesPerInchChange,
  onDistanceChange,
  onOrderChange,
  onRecordSelected,
  onRecordAllOrders,
  onResetDefaults,
}: GratingControlsProps) {
  const orderImpossible = selectedOrder > maxOrder

  return (
    <div className="space-y-4 rounded-xl border border-rule bg-panel p-4 shadow-xs">
      <div className="flex items-center justify-between border-b border-rule pb-2.5">
        <h2 className="text-sm font-bold text-ink">Benchtop Controls</h2>
        <button
          type="button"
          onClick={onResetDefaults}
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold text-ink-muted hover:bg-panel-subtle hover:text-ink"
          aria-label="Reset grating apparatus"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          Reset
        </button>
      </div>

      {/* Laser Power Toggle */}
      <button
        type="button"
        onClick={onToggleLaser}
        aria-pressed={laserOn}
        className={`flex w-full items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-bold transition ${
          laserOn
            ? 'border-red-700 bg-red-600 text-white shadow-xs hover:bg-red-700'
            : 'border-rule bg-panel-subtle text-ink hover:border-lab-primary-border hover:bg-lab-primary-soft hover:text-lab-primary'
        }`}
      >
        <Power className="h-4 w-4" aria-hidden="true" />
        Laser Power: {laserOn ? 'ON' : 'OFF'}
      </button>

      {/* Laser Source Selection */}
      <div>
        <span className="mb-1.5 block text-xs font-bold text-ink">Laser Source</span>
        <div className="grid grid-cols-2 gap-1.5">
          {GRATING_LASER_PRESETS.map((preset) => {
            const active = Math.abs(wavelengthNm - preset.wavelengthNm) < 0.5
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
                <div className="text-[11px] font-bold">{preset.name}</div>
                <div className="font-mono text-[10px] opacity-80">{preset.wavelengthNm} nm</div>
              </button>
            )
          })}
        </div>
        {isFreeMode && (
          <div className="mt-2.5 rounded-lg border border-rule bg-panel-subtle p-2.5">
            <KnobSlider
              id="laser-wavelength-slider"
              label="Custom λ (Free Mode)"
              value={wavelengthNm}
              min={400}
              max={700}
              step={1}
              fineStep={0.5}
              unit="nm"
              onChange={onWavelengthChange}
            />
          </div>
        )}
      </div>

      {/* Grating Density Selection */}
      <div className="space-y-2">
        <label htmlFor="grating-density-select" className="block text-xs font-bold text-ink">
          Grating Line Density (N)
        </label>
        <select
          id="grating-density-select"
          value={
            GRATING_DENSITY_PRESETS.some((p) => p.linesPerInch === linesPerInch)
              ? linesPerInch
              : 'custom'
          }
          onChange={(e) => {
            const val = Number(e.target.value)
            if (Number.isFinite(val)) onLinesPerInchChange(val)
          }}
          className="w-full rounded-lg border border-rule bg-panel px-3 py-2 font-mono text-xs font-semibold text-ink focus:border-lab-primary focus:outline-2 focus:outline-lab-primary/20"
        >
          {GRATING_DENSITY_PRESETS.map((p) => (
            <option key={p.id} value={p.linesPerInch}>
              {p.label} ({p.linesPerMmNote})
            </option>
          ))}
          {!GRATING_DENSITY_PRESETS.some((p) => p.linesPerInch === linesPerInch) && (
            <option value="custom">{linesPerInch.toLocaleString()} LPI (Custom)</option>
          )}
        </select>

        {isFreeMode && (
          <div className="rounded-lg border border-rule bg-panel-subtle p-2.5">
            <KnobSlider
              id="grating-lpi-slider"
              label="Custom Grating N"
              value={linesPerInch}
              min={2500}
              max={25000}
              step={500}
              fineStep={100}
              unit="LPI"
              onChange={onLinesPerInchChange}
            />
          </div>
        )}
      </div>

      {/* Screen Distance D */}
      <div className="rounded-lg border border-rule bg-panel-subtle p-3">
        <KnobSlider
          id="grating-distance-slider"
          label="Grating–Screen Distance (D)"
          value={screenDistanceCm}
          min={SCALE_SPEC.minDistanceCm}
          max={SCALE_SPEC.maxDistanceCm}
          step={1}
          fineStep={SCALE_SPEC.distanceLeastCountCm}
          unit="cm"
          description="Scale LC = 0.1 cm"
          onChange={onDistanceChange}
        />
      </div>

      {/* Diffraction Order Selection */}
      <div>
        <span className="mb-1.5 block text-xs font-bold text-ink">
          Diffraction Order (n) · Observable: 0..{maxOrder}
        </span>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Select diffraction order">
          {[0, 1, 2, 3, 4].map((n) => {
            const impossible = n > maxOrder
            const active = selectedOrder === n
            return (
              <button
                key={n}
                type="button"
                onClick={() => onOrderChange(n)}
                aria-pressed={active}
                title={impossible ? `Impossible for this grating (sinθ > 1)` : `Select order n = ${n}`}
                className={`rounded-md border px-2.5 py-1.5 font-mono text-xs font-bold transition ${
                  active
                    ? impossible
                      ? 'border-amber-500 bg-amber-600 text-white'
                      : 'border-lab-primary bg-lab-primary text-white'
                    : impossible
                      ? 'border-dashed border-rule bg-panel-subtle text-ink-soft hover:border-amber-400'
                      : 'border-rule bg-panel text-ink hover:border-lab-primary-border'
                }`}
              >
                n={n}
              </button>
            )
          })}
        </div>
        {orderImpossible && (
          <p className="mt-1.5 rounded bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-800">
            Order n={selectedOrder} is physically impossible for this grating/laser (nλ ≥ g ⇒ sinθ ≥ 1).
          </p>
        )}
      </div>

      {/* Record Buttons */}
      <div className="space-y-2 pt-1">
        <button
          type="button"
          onClick={onRecordSelected}
          disabled={!laserOn || orderImpossible}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-lab-primary px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-lab-primary-hover disabled:cursor-not-allowed disabled:opacity-45"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          Record Order n={selectedOrder} (Simulated)
        </button>

        <button
          type="button"
          onClick={onRecordAllOrders}
          disabled={!laserOn || maxOrder < 1}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-lab-primary-border bg-lab-primary-soft px-3 py-2 text-xs font-semibold text-lab-primary transition hover:bg-lab-primary hover:text-white disabled:opacity-45"
        >
          <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
          Record All Orders (0..{maxOrder})
        </button>
      </div>
    </div>
  )
}
