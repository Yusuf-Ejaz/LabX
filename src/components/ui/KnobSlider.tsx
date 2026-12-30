import { Minus, Plus } from 'lucide-react'
import { decimalsForResolution } from '../../core/utils/format'

interface KnobSliderProps {
  id: string
  label: string
  value: number
  min: number
  max: number
  step: number
  fineStep?: number
  unit: string
  accentColor?: string
  description?: string
  disabled?: boolean
  onChange: (value: number) => void
}

export function KnobSlider({
  id,
  label,
  value,
  min,
  max,
  step,
  fineStep,
  unit,
  accentColor = '#0f5c52',
  description,
  disabled = false,
  onChange,
}: KnobSliderProps) {
  const effectiveFine = fineStep ?? step
  const decimals = decimalsForResolution(Math.min(step, effectiveFine))
  const clamped = Math.min(max, Math.max(min, value))
  const pct = max > min ? ((clamped - min) / (max - min)) * 100 : 0

  const setSafe = (next: number) => {
    const rounded = Number(Math.min(max, Math.max(min, next)).toFixed(decimals))
    onChange(rounded)
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-bold text-ink sm:text-sm">
          {label}
        </label>
        <div className="flex items-center gap-1 rounded-md border border-rule bg-panel-subtle px-2 py-0.5">
          <input
            type="number"
            aria-label={`${label} numeric input in ${unit}`}
            value={clamped}
            min={min}
            max={max}
            step={effectiveFine}
            disabled={disabled}
            onChange={(e) => {
              const parsed = parseFloat(e.target.value)
              if (Number.isFinite(parsed)) {
                setSafe(parsed)
              }
            }}
            className="w-16 bg-transparent text-right font-mono text-xs font-bold text-ink tabular-nums outline-none disabled:opacity-50 sm:text-sm"
          />
          <span className="font-mono text-xs font-medium text-ink-muted">{unit}</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setSafe(clamped - effectiveFine)}
          disabled={disabled || clamped <= min}
          aria-label={`Decrease ${label} by ${effectiveFine} ${unit}`}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-rule bg-panel text-ink transition hover:border-lab-primary-border hover:bg-lab-primary-soft hover:text-lab-primary disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={effectiveFine}
          value={clamped}
          disabled={disabled}
          onChange={(e) => setSafe(parseFloat(e.target.value))}
          className="lab-slider flex-1"
          style={
            {
              '--slider-pct': `${pct}%`,
              '--slider-fill': accentColor,
            } as React.CSSProperties
          }
        />

        <button
          type="button"
          onClick={() => setSafe(clamped + effectiveFine)}
          disabled={disabled || clamped >= max}
          aria-label={`Increase ${label} by ${effectiveFine} ${unit}`}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-rule bg-panel text-ink transition hover:border-lab-primary-border hover:bg-lab-primary-soft hover:text-lab-primary disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex items-center justify-between text-[11px] text-ink-soft">
        <span className="font-mono tabular-nums">
          {min.toFixed(decimals)} {unit}
        </span>
        {description && <span className="truncate px-2 text-center text-ink-muted">{description}</span>}
        <span className="font-mono tabular-nums">
          {max.toFixed(decimals)} {unit}
        </span>
      </div>
    </div>
  )
}
