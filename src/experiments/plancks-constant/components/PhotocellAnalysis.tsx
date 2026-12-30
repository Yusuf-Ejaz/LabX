import { CheckCircle2 } from 'lucide-react'
import type { PhotoelectricAnalysisSummary } from '../physics/calculations'
import { ACCEPTED_PLANCK_JS, ELEMENTARY_CHARGE_C } from '../physics/photoelectricPresets'
import type { PhotoelectricSolution } from '../physics/photoelectricModel'
import { StoppingPotentialGraph } from './StoppingPotentialGraph'

interface PhotocellAnalysisProps {
  analysis: PhotoelectricAnalysisSummary
  solution: PhotoelectricSolution
}

export function PhotocellAnalysis({ analysis, solution }: PhotocellAnalysisProps) {
  const reg = analysis.regression

  const cards = [
    {
      label: "Experimental Planck's Constant (h)",
      value: reg ? `${reg.planckHJs.toExponential(4)} J·s` : '—',
      sub: reg ? `Uncertainty: ±${reg.planckUncertaintyJs.toExponential(2)} J·s` : 'Record ≥ 2 distinct frequencies',
      formula: 'h = e × slope',
    },
    {
      label: 'Accepted Reference Value (CODATA)',
      value: `${ACCEPTED_PLANCK_JS.toExponential(4)} J·s`,
      sub: 'Used strictly for validation — never substituted as result',
      formula: 'h_ref = 6.62607015 × 10⁻³⁴ J·s',
    },
    {
      label: 'Percentage Error',
      value: reg ? `${reg.percentErrorPct.toFixed(2)}%` : '—',
      sub: reg ? `R² = ${reg.rSquared.toFixed(5)} across ${reg.pointCount} readings` : 'Calculated after OLS fit',
      formula: '|h_exp − h_ref| / h_ref × 100%',
    },
    {
      label: 'Best-Fit Slope (dVs / dν)',
      value: reg ? `${reg.slopeVsPerHz.toExponential(4)} V·s` : '—',
      sub: `Elementary charge e = ${ELEMENTARY_CHARGE_C.toExponential(4)} C`,
      formula: 'slope = h / e',
    },
    {
      label: 'Extracted Work Function (φ)',
      value: reg ? `${reg.extractedWorkFunctionEv.toFixed(3)} eV` : '—',
      sub: `Assumed photocathode φ = ${solution.workFunctionEv.toFixed(2)} eV`,
      formula: 'φ = −e × intercept',
    },
    {
      label: 'Threshold Frequency (ν₀)',
      value: reg?.extractedThresholdHz
        ? `${(reg.extractedThresholdHz / 1e14).toFixed(3)} × 10¹⁴ Hz`
        : '—',
      sub: `Model ν₀ = ${(solution.thresholdFrequencyHz / 1e14).toFixed(3)} × 10¹⁴ Hz`,
      formula: 'ν₀ = −intercept / slope',
    },
  ]

  return (
    <div className="space-y-5">
      <StoppingPotentialGraph analysis={analysis} solution={solution} />

      {reg && (
        <section
          aria-label="Planck constant experimental result"
          className="rounded-xl border border-lab-primary-border bg-lab-primary-soft/65 p-4 sm:p-5"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-lab-primary" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold text-lab-primary">Result Statement</h2>
              <p className="mt-1 text-sm leading-relaxed text-ink">
                From the least-squares straight-line graph of stopping potential <strong className="font-mono">Vs</strong> against frequency{' '}
                <strong className="font-mono">ν</strong> across <strong className="font-mono">{reg.pointCount}</strong> observations, the experimental value of Planck&apos;s constant is{' '}
                <strong className="font-mono text-lab-primary">
                  h = ({(reg.planckHJs / 1e-34).toFixed(3)} ± {(reg.planckUncertaintyJs / 1e-34).toFixed(3)}) × 10⁻³⁴ J·s
                </strong>{' '}
                (accepted: <span className="font-mono">6.626 × 10⁻³⁴ J·s</span>, percentage error:{' '}
                <span className="font-mono font-semibold">{reg.percentErrorPct.toFixed(2)}%</span>). The extracted photocathode work function is{' '}
                <span className="font-mono font-semibold">φ = {reg.extractedWorkFunctionEv.toFixed(2)} eV</span>.
              </p>
            </div>
          </div>
        </section>
      )}

      <section aria-label="Calculated photoelectric parameters">
        <h2 className="mb-3 text-base font-bold text-ink">Slope, Work Function &amp; Error Analysis</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => (
            <div key={card.label} className="rounded-xl border border-rule bg-panel p-4 shadow-xs">
              <p className="text-xs font-semibold text-ink-muted">{card.label}</p>
              <p className="mt-1.5 font-mono text-xl font-bold text-ink tabular-nums">{card.value}</p>
              <p className="mt-1 text-xs text-ink-muted">{card.sub}</p>
              <div className="mt-2.5 rounded bg-panel-subtle px-2 py-1 font-mono text-[10px] text-lab-primary">
                {card.formula}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
