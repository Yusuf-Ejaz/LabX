import { formatReading } from '../../core/utils/format'

interface DigitalMeterProps {
  id: string
  label: string
  modelTag: string
  value: number
  unit: string
  resolution: number
  rangeLabel: string
  maxScale: number
  tone?: 'sage' | 'amber' | 'neutral'
  warningText?: string | null
  polarityNote?: string
}

export function DigitalMeter({
  id,
  label,
  modelTag,
  value,
  unit,
  resolution,
  rangeLabel,
  maxScale,
  tone = 'sage',
  warningText,
  polarityNote,
}: DigitalMeterProps) {
  const formatted = formatReading(value, resolution)
  const magnitudePct = Math.min(100, Math.max(0, (Math.abs(value) / Math.max(maxScale, 1e-9)) * 100))

  const screenClass =
    tone === 'amber'
      ? 'bg-lcd-amber-bg text-lcd-amber'
      : 'bg-lcd-bg text-lcd-text'

  const barClass =
    tone === 'amber'
      ? 'bg-lcd-amber'
      : 'bg-lcd-text'

  return (
    <div
      id={id}
      className="chassis-surface rounded-xl border border-bezel-edge p-3 text-white sm:p-3.5"
      aria-label={`${label} reading ${formatted} ${unit}`}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span
            className={`h-2 w-2 rounded-full ${tone === 'amber' ? 'bg-amber-400' : 'bg-emerald-400'}`}
            aria-hidden="true"
          />
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
            {label}
          </span>
        </div>
        <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
          {modelTag}
        </span>
      </div>

      {/* Recessed LCD Display */}
      <div className={`lab-lcd rounded-lg px-3 py-2.5 ${screenClass}`}>
        <div className="flex items-baseline justify-end gap-2">
          <output
            htmlFor={id}
            className="font-mono text-2xl font-bold leading-none tracking-tight tabular-nums sm:text-[1.75rem]"
            data-testid={`${id}-value`}
          >
            {formatted}
          </output>
          <span className="font-mono text-sm font-semibold opacity-90">{unit}</span>
        </div>

        {/* Analog bar-graph indicator */}
        <div className="mt-2.5 flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
            <div
              className={`h-full rounded-full transition-all duration-150 ${barClass}`}
              style={{ width: `${magnitudePct}%` }}
            />
          </div>
          <span className="font-mono text-[10px] opacity-75 tabular-nums">
            {Math.round(magnitudePct)}% FS
          </span>
        </div>
      </div>

      {/* Instrument specs footer */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 font-mono text-[10px] text-slate-300">
        <span>Range: {rangeLabel}</span>
        <span>Res: {resolution} {unit}</span>
      </div>
      {polarityNote && (
        <p className="mt-1 text-[10px] text-slate-400">{polarityNote}</p>
      )}
      {warningText && (
        <p className="mt-1.5 rounded bg-amber-500/20 px-2 py-1 text-[10px] font-medium text-amber-200">
          {warningText}
        </p>
      )}
    </div>
  )
}
