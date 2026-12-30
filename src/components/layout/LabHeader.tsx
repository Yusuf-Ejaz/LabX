import { ArrowLeft, BookOpen, FlaskConical } from 'lucide-react'
import type { ExperimentMetadata } from '../../core/types/experiment'

interface LabHeaderProps {
  activeExperiment?: ExperimentMetadata | null
  onHome: () => void
  implementedCount: number
  totalCount: number
}

export function LabHeader({
  activeExperiment,
  onHome,
  implementedCount,
  totalCount,
}: LabHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-rule bg-panel/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          {activeExperiment ? (
            <button
              type="button"
              onClick={onHome}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-rule bg-panel-subtle px-2.5 py-1.5 text-sm font-medium text-ink transition hover:border-lab-primary-border hover:bg-lab-primary-soft hover:text-lab-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lab-primary"
              aria-label="Back to laboratory dashboard"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">All Experiments</span>
            </button>
          ) : (
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-lab-primary text-white shadow-sm"
              aria-hidden="true"
            >
              <FlaskConical className="h-5 w-5" />
            </div>
          )}

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onHome}
                className="truncate text-left text-sm font-bold tracking-tight text-ink hover:text-lab-primary sm:text-base"
              >
                MANUU Virtual Physics Lab
              </button>
              <span className="hidden rounded border border-rule bg-panel-subtle px-1.5 py-0.5 font-mono text-[11px] font-medium text-ink-muted md:inline-block">
                B.Tech CS · Sem I
              </span>
            </div>
            {activeExperiment ? (
              <p className="truncate text-xs text-ink-muted">
                <span className="font-mono font-semibold text-lab-primary">{activeExperiment.code}</span>
                <span className="mx-1.5 text-rule-strong">/</span>
                {activeExperiment.title}
              </p>
            ) : (
              <p className="truncate text-xs text-ink-muted">
                Maulana Azad National Urdu University · Applied Physics Laboratory
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div
            className="hidden items-center gap-1.5 rounded-full border border-lab-primary-border bg-lab-primary-soft px-3 py-1 text-xs font-semibold text-lab-primary sm:flex"
            title="Active milestone progress"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="tabular-nums">
              {implementedCount} of {totalCount} Live
            </span>
          </div>
          <span className="rounded border border-rule bg-panel-subtle px-2 py-1 font-mono text-[11px] font-medium text-ink-muted sm:hidden tabular-nums">
            {implementedCount}/{totalCount} Live
          </span>
        </div>
      </div>
    </header>
  )
}
