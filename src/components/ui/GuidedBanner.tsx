import { CheckCircle2, ChevronLeft, ChevronRight, Lightbulb } from 'lucide-react'
import type { GuidedStep } from '../../core/types/experiment'

interface GuidedBannerProps {
  steps: GuidedStep[]
  completedStepIds: string[]
  currentIndex: number
  onSelectIndex: (index: number) => void
  onQuickAction?: (stepId: string) => void
}

export function GuidedBanner({
  steps,
  completedStepIds,
  currentIndex,
  onSelectIndex,
  onQuickAction,
}: GuidedBannerProps) {
  const safeIndex = Math.min(Math.max(currentIndex, 0), steps.length - 1)
  const step = steps[safeIndex]
  const isDone = completedStepIds.includes(step.id)
  const doneCount = steps.filter((s) => completedStepIds.includes(s.id)).length
  const pct = Math.round((doneCount / steps.length) * 100)

  return (
    <section
      aria-label="Guided experiment checklist"
      className="rounded-xl border border-lab-primary-border bg-panel p-3.5 shadow-xs sm:p-4"
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded bg-lab-primary px-2 py-0.5 font-mono text-[11px] font-bold text-white">
            STEP {safeIndex + 1}/{steps.length}
          </span>
          <h2 className="text-sm font-bold text-ink">{step.title}</h2>
          {isDone && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-status-ok">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Completed
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-semibold text-lab-primary tabular-nums">
            {doneCount}/{steps.length} done ({pct}%)
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onSelectIndex(safeIndex - 1)}
              disabled={safeIndex === 0}
              aria-label="Previous guided step"
              className="flex h-7 w-7 items-center justify-center rounded-md border border-rule bg-panel-subtle text-ink transition hover:border-lab-primary-border hover:text-lab-primary disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onSelectIndex(safeIndex + 1)}
              disabled={safeIndex === steps.length - 1}
              aria-label="Next guided step"
              className="flex h-7 w-7 items-center justify-center rounded-md border border-rule bg-panel-subtle text-ink transition hover:border-lab-primary-border hover:text-lab-primary disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Step progress strip */}
      <div className="mb-3 flex gap-1.5" role="list" aria-label="Guided step progress">
        {steps.map((s, idx) => {
          const completed = completedStepIds.includes(s.id)
          const active = idx === safeIndex
          return (
            <button
              key={s.id}
              type="button"
              role="listitem"
              onClick={() => onSelectIndex(idx)}
              aria-label={`Go to step ${idx + 1}: ${s.title}${completed ? ' (completed)' : ''}`}
              className={`h-2 flex-1 rounded-full transition ${
                completed
                  ? 'bg-status-ok'
                  : active
                    ? 'bg-lab-primary'
                    : 'bg-rule hover:bg-rule-strong'
              }`}
            />
          )
        })}
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm text-ink">{step.instruction}</p>
          <p className="inline-flex items-start gap-1.5 text-xs text-ink-muted">
            <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
            <span>{step.hint}</span>
          </p>
        </div>

        {step.recommendedAction && onQuickAction && (
          <button
            type="button"
            onClick={() => onQuickAction(step.id)}
            className="shrink-0 rounded-lg border border-lab-primary-border bg-lab-primary-soft px-3 py-1.5 text-xs font-semibold text-lab-primary transition hover:bg-lab-primary hover:text-white"
          >
            {step.recommendedAction}
          </button>
        )}
      </div>
    </section>
  )
}
