import { Compass, FlaskConical, HelpCircle, LineChart, Table2, BookText, Info, X } from 'lucide-react'
import { useState } from 'react'
import type { ReactNode } from 'react'
import type {
  ExperimentMetadata,
  ExperimentTabId,
  LabMode,
  ModelAssumption,
} from '../../core/types/experiment'

interface ExperimentShellProps {
  metadata: ExperimentMetadata
  mode: LabMode
  onModeChange: (mode: LabMode) => void
  activeTab: ExperimentTabId
  onTabChange: (tab: ExperimentTabId) => void
  observationCount: number
  assumptions: ModelAssumption[]
  guidedBanner?: ReactNode
  children: ReactNode
}

const TABS: { id: ExperimentTabId; label: string; shortLabel: string; icon: typeof FlaskConical }[] = [
  { id: 'workbench', label: 'Lab Workbench', shortLabel: 'Bench', icon: FlaskConical },
  { id: 'observations', label: 'Observation Table', shortLabel: 'Table', icon: Table2 },
  { id: 'analysis', label: 'Graph & Analysis', shortLabel: 'Graph', icon: LineChart },
  { id: 'theory', label: 'Theory & Procedure', shortLabel: 'Guide', icon: BookText },
  { id: 'viva', label: 'Viva Questions', shortLabel: 'Viva', icon: HelpCircle },
]

export function ExperimentShell({
  metadata,
  mode,
  onModeChange,
  activeTab,
  onTabChange,
  observationCount,
  assumptions,
  guidedBanner,
  children,
}: ExperimentShellProps) {
  const [showAssumptions, setShowAssumptions] = useState(false)

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-4 sm:px-6 sm:py-6">
      {/* Experiment Header Strip */}
      <section className="mb-4 rounded-xl border border-rule bg-panel p-4 shadow-xs sm:mb-5 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded bg-lab-primary-soft px-2 py-0.5 font-mono font-semibold text-lab-primary">
                Exp {metadata.number.toString().padStart(2, '0')} · {metadata.code}
              </span>
              <span className="text-ink-muted">{metadata.syllabusUnit}</span>
              <span className="hidden text-rule-strong sm:inline">•</span>
              <span className="font-mono text-ink-muted">{metadata.keyFormula}</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
              {metadata.title}
            </h1>
            <p className="mt-1 max-w-3xl text-sm text-ink-muted">{metadata.aim}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 lg:shrink-0">
            {/* Guided / Free Mode Switch */}
            <div
              role="group"
              aria-label="Experiment mode"
              className="inline-flex rounded-lg border border-rule bg-panel-subtle p-0.5"
            >
              <button
                type="button"
                onClick={() => onModeChange('guided')}
                aria-pressed={mode === 'guided'}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-lab-primary ${
                  mode === 'guided'
                    ? 'bg-lab-primary text-white shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                Guided Mode
              </button>
              <button
                type="button"
                onClick={() => onModeChange('free')}
                aria-pressed={mode === 'free'}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-lab-primary ${
                  mode === 'free'
                    ? 'bg-ink text-white shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                Free Mode
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowAssumptions((prev) => !prev)}
              aria-expanded={showAssumptions}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-panel px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-lab-primary-border hover:bg-lab-primary-soft hover:text-lab-primary focus-visible:outline-2 focus-visible:outline-lab-primary"
            >
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
              Model Assumptions
            </button>
          </div>
        </div>

        {/* Collapsible Model Assumptions Drawer */}
        {showAssumptions && (
          <div
            className="mt-4 rounded-lg border border-lab-primary-border bg-lab-primary-soft/60 p-4"
            role="region"
            aria-label="Physical model assumptions"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-lab-primary">
                Scientific Model Assumptions &amp; Instrument Resolution
              </h2>
              <button
                type="button"
                onClick={() => setShowAssumptions(false)}
                className="rounded p-1 text-ink-muted hover:bg-white/70 hover:text-ink"
                aria-label="Close model assumptions"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {assumptions.map((item) => (
                <div key={item.id} className="rounded-md border border-rule/80 bg-panel p-3">
                  <h3 className="text-xs font-bold text-ink">{item.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">{item.statement}</p>
                  <p className="mt-1.5 text-[11px] font-medium text-lab-primary">
                    Impact: {item.impact}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Optional Guided Mode Banner */}
      {mode === 'guided' && guidedBanner && <div className="mb-4 sm:mb-5">{guidedBanner}</div>}

      {/* Section Tabs */}
      <nav
        aria-label="Experiment sections"
        className="mb-4 overflow-x-auto pb-1 sm:mb-5"
      >
        <div className="inline-flex min-w-full gap-1 rounded-xl border border-rule bg-panel p-1 shadow-xs sm:min-w-0">
          {TABS.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onTabChange(tab.id)}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-lab-primary sm:flex-initial sm:px-4 sm:text-sm ${
                  isActive
                    ? 'bg-lab-primary text-white shadow-xs'
                    : 'text-ink-muted hover:bg-panel-subtle hover:text-ink'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.shortLabel}</span>
                {tab.id === 'observations' && observationCount > 0 && (
                  <span
                    className={`ml-0.5 rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                      isActive ? 'bg-white/20 text-white' : 'bg-lab-primary-soft text-lab-primary'
                    }`}
                  >
                    {observationCount}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </nav>

      {/* Active Tab Content */}
      <div>{children}</div>
    </main>
  )
}
