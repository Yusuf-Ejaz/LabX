import { ArrowRight, CheckCircle2, Clock, Search, Wrench } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { ExperimentCategory, ExperimentId, ExperimentMetadata } from '../../core/types/experiment'
import { ExperimentThumb } from './ExperimentThumb'

interface LabDashboardProps {
  experiments: ExperimentMetadata[]
  onSelectExperiment: (id: ExperimentId) => void
}

const CATEGORIES: ('All' | ExperimentCategory)[] = [
  'All',
  'Semiconductors',
  'Optics',
  'Modern Physics',
  'Thermal Physics',
]

export function LabDashboard({ experiments, onSelectExperiment }: LabDashboardProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ExperimentCategory>('All')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return experiments.filter((exp) => {
      const catOk = selectedCategory === 'All' || exp.category === selectedCategory
      const queryOk =
        !q ||
        exp.title.toLowerCase().includes(q) ||
        exp.code.toLowerCase().includes(q) ||
        exp.aim.toLowerCase().includes(q) ||
        exp.category.toLowerCase().includes(q)
      return catOk && queryOk
    })
  }, [experiments, selectedCategory, query])

  const readyExperiments = experiments.filter((e) => e.status === 'ready')

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
      {/* Hero Lab Overview */}
      <section className="mb-8 rounded-2xl border border-rule bg-panel p-5 shadow-xs sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-lab-primary">
              MANUU Virtual Physics Lab · B.Tech CS · Sem I
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">
              LabX
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
              Perform syllabus experiments on a calibrated virtual benchtop with real physical
              equations, honest instrument resolution, live graphs, guided steps, viva practice,
              and CSV lab records. Zero fabricated or randomized data.
            </p>

            {readyExperiments.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                {readyExperiments.map((exp, idx) => (
                  <button
                    key={exp.id}
                    type="button"
                    onClick={() => onSelectExperiment(exp.id)}
                    className={
                      idx === 0
                        ? 'inline-flex items-center gap-2 rounded-lg bg-lab-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-lab-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lab-primary'
                        : 'inline-flex items-center gap-2 rounded-lg border border-lab-primary-border bg-lab-primary-soft px-4 py-2.5 text-sm font-semibold text-lab-primary transition hover:bg-lab-primary hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lab-primary'
                    }
                  >
                    Open {exp.shortTitle} Lab
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ))}
                <span className="w-full text-xs text-ink-muted sm:w-auto">
                  {readyExperiments.length} of {experiments.length} live
                  {experiments.length - readyExperiments.length > 0
                    ? ` · ${experiments.length - readyExperiments.length} planned`
                    : ' · Full syllabus complete'}
                </span>
              </div>
            )}
          </div>

          {/* Bench Summary Specs */}
          <dl className="grid grid-cols-3 gap-3 rounded-xl border border-rule bg-panel-subtle p-4 lg:w-80 lg:shrink-0">
            <div>
              <dt className="text-[11px] font-medium text-ink-soft">Syllabus Labs</dt>
              <dd className="mt-0.5 font-mono text-xl font-bold text-ink tabular-nums">
                {experiments.length}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-medium text-ink-soft">Implemented</dt>
              <dd className="mt-0.5 font-mono text-xl font-bold text-lab-primary tabular-nums">
                {experiments.filter((e) => e.status === 'ready').length}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-medium text-ink-soft">Data Mode</dt>
              <dd className="mt-0.5 font-mono text-sm font-bold leading-7 text-ink">
                Exact
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="Filter experiments by physics category"
          className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                aria-pressed={active}
                className={`whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-lab-primary bg-lab-primary text-white'
                    : 'border-rule bg-panel text-ink-muted hover:border-rule-strong hover:text-ink'
                }`}
              >
                {category}
              </button>
            )
          })}
        </div>

        <label className="relative flex w-full items-center sm:w-64">
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-ink-soft" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search experiment or code..."
            aria-label="Search syllabus experiments"
            className="w-full rounded-lg border border-rule bg-panel py-1.5 pr-3 pl-9 text-sm text-ink placeholder:text-ink-soft focus:border-lab-primary focus:outline-2 focus:outline-lab-primary/20"
          />
        </label>
      </div>

      {/* Eight Syllabus Experiment Cards */}
      <section aria-label="Syllabus experiments list" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((exp) => {
          const isReady = exp.status === 'ready'
          return (
            <article
              key={exp.id}
              className={`group flex flex-col rounded-xl border bg-panel transition ${
                isReady
                  ? 'border-lab-primary-border shadow-sm hover:-translate-y-0.5 hover:border-lab-primary hover:shadow-md'
                  : 'border-rule opacity-90'
              }`}
            >
              {/* Schematic preview band */}
              <div
                className={`relative border-b px-4 py-3 ${
                  isReady ? 'border-lab-primary-border/60 bg-lab-primary-soft/45' : 'border-rule bg-panel-subtle'
                }`}
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold text-ink-muted">
                    {exp.code}
                  </span>
                  {isReady ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-lab-primary px-2 py-0.5 text-[10px] font-bold text-white">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      Interactive
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-rule bg-panel px-2 py-0.5 text-[10px] font-semibold text-ink-soft">
                      <Wrench className="h-2.5 w-2.5" aria-hidden="true" />
                      Planned
                    </span>
                  )}
                </div>
                <ExperimentThumb id={exp.id} active={isReady} />
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col p-4">
                <span className="text-[11px] font-semibold text-ink-soft">{exp.category}</span>
                <h2 className="mt-1 text-base font-bold leading-snug text-ink">
                  {exp.title}
                </h2>
                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-ink-muted">
                  {exp.aim}
                </p>

                <div className="mt-3 rounded-md bg-panel-subtle px-2.5 py-1.5 font-mono text-[11px] text-ink">
                  {exp.keyFormula}
                </div>

                <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                  <span className="inline-flex items-center gap-1 text-[11px] text-ink-soft">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {exp.durationMinutes} min
                  </span>

                  {isReady ? (
                    <button
                      type="button"
                      onClick={() => onSelectExperiment(exp.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-lab-primary px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-lab-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lab-primary"
                    >
                      Launch Lab
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : (
                    <span className="text-[11px] font-medium text-ink-soft">
                      Milestone 2+
                    </span>
                  )}
                </div>
              </div>
            </article>
          )
        })}
      </section>

      {filtered.length === 0 && (
        <div className="mt-6 rounded-xl border border-rule bg-panel p-8 text-center">
          <p className="text-sm font-medium text-ink">No syllabus experiments match your filter.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All')
              setQuery('')
            }}
            className="mt-3 rounded-lg border border-rule bg-panel-subtle px-3 py-1.5 text-xs font-semibold text-lab-primary hover:bg-lab-primary-soft"
          >
            Reset Filters
          </button>
        </div>
      )}
    </main>
  )
}
