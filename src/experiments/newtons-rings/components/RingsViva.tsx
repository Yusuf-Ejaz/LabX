import { CheckCircle2, ChevronDown, Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { RINGS_VIVA_QUESTIONS } from '../data/content'

export function RingsViva() {
  const [revealedIds, setRevealedIds] = useState<string[]>([])
  const [reviewedIds, setReviewedIds] = useState<string[]>([])

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
    setReviewedIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }

  const revealAll = () => {
    setRevealedIds(RINGS_VIVA_QUESTIONS.map((q) => q.id))
    setReviewedIds(RINGS_VIVA_QUESTIONS.map((q) => q.id))
  }

  const hideAll = () => setRevealedIds([])

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rule bg-panel px-4 py-3.5 shadow-xs">
        <div>
          <h2 className="text-sm font-bold text-ink">Newton&apos;s Rings Viva Voce Bank</h2>
          <p className="text-xs text-ink-muted">
            {reviewedIds.length} of {RINGS_VIVA_QUESTIONS.length} questions reviewed · Practice before revealing model answers
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={revealAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-panel-subtle px-3 py-1.5 text-xs font-semibold text-ink hover:border-lab-primary-border hover:text-lab-primary"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Reveal All
          </button>
          <button
            type="button"
            onClick={hideAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-panel-subtle px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
          >
            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            Hide All
          </button>
        </div>
      </div>

      <div className="space-y-2.5">
        {RINGS_VIVA_QUESTIONS.map((item, idx) => {
          const isOpen = revealedIds.includes(item.id)
          const isReviewed = reviewedIds.includes(item.id)
          return (
            <article
              key={item.id}
              className="rounded-xl border border-rule bg-panel shadow-xs transition hover:border-rule-strong"
            >
              <button
                type="button"
                onClick={() => toggleReveal(item.id)}
                aria-expanded={isOpen}
                className="flex w-full items-start justify-between gap-3 p-4 text-left"
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-lab-primary-soft font-mono text-xs font-bold text-lab-primary">
                    {idx + 1}
                  </span>
                  <div>
                    <div className="mb-1 flex flex-wrap items-center gap-1.5">
                      <span className="rounded bg-panel-subtle px-2 py-0.5 text-[10px] font-semibold text-ink-muted">
                        {item.concept}
                      </span>
                      <span className="rounded border border-rule px-1.5 py-0.5 font-mono text-[10px] text-ink-soft">
                        {item.difficulty}
                      </span>
                      {isReviewed && (
                        <CheckCircle2
                          className="h-3.5 w-3.5 text-status-ok"
                          aria-label="Reviewed"
                        />
                      )}
                    </div>
                    <h3 className="text-sm font-semibold text-ink">{item.question}</h3>
                  </div>
                </div>
                <ChevronDown
                  className={`mt-1 h-4 w-4 shrink-0 text-ink-soft transition-transform ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {isOpen && (
                <div className="border-t border-rule bg-lab-primary-soft/35 px-4 py-3 text-sm leading-relaxed text-ink">
                  <strong className="text-lab-primary">Answer: </strong>
                  {item.answer}
                </div>
              )}
            </article>
          )
        })}
      </div>
    </div>
  )
}
