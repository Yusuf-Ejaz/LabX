import { CheckCircle2 } from 'lucide-react'
import type { ThermistorAnalysisSummary } from '../physics/calculations'
import type { ThermistorSolution } from '../physics/thermistorModel'
import { ThermistorGraphs } from './ThermistorGraphs'

interface ThermistorAnalysisProps {
  analysis: ThermistorAnalysisSummary
  solution: ThermistorSolution
}

export function ThermistorAnalysis({ analysis, solution }: ThermistorAnalysisProps) {
  const reg = analysis.regression

  const cards = [
    {
      label: 'Material Constant, β (OLS Slope)',
      value: reg ? `${reg.betaKelvin.toFixed(1)} ± ${reg.combinedBetaUncertaintyK.toFixed(1)} K` : '—',
      sub: reg ? `Nominal model β = ${solution.betaKelvin} K · R² = ${reg.rSquared.toFixed(5)}` : 'Record ≥ 2 distinct temperatures',
      formula: 'slope of ln(R) vs 1/T = β',
    },
    {
      label: 'Extracted Reference R₀ (25 °C)',
      value: reg ? `${reg.extractedR0Ohm.toFixed(0)} Ω` : '—',
      sub: `Model preset R₀ = ${solution.r0Ohm.toLocaleString()} Ω`,
      formula: 'R₀ = exp(intercept + β / 298.15)',
    },
    {
      label: 'Temp. Coefficient α (at 25 °C)',
      value: reg ? `${reg.alphaAt25PctPerC.toFixed(2)} %/°C` : `${solution.alphaPctPerC.toFixed(2)} %/°C`,
      sub: `Negative (NTC) · Live dR/dT = ${solution.dRdTOhmPerK.toFixed(1)} Ω/K`,
      formula: 'α = (1/R)(dR/dT) = −β / T²',
    },
    {
      label: 'Heating Cycle β',
      value: analysis.heatingRegression ? `${analysis.heatingRegression.betaKelvin.toFixed(1)} K` : '—',
      sub: `${analysis.heatingCount} heating readings`,
      formula: 'OLS on Heating subset',
    },
    {
      label: 'Cooling Cycle β',
      value: analysis.coolingRegression ? `${analysis.coolingRegression.betaKelvin.toFixed(1)} K` : '—',
      sub: `${analysis.coolingCount} cooling readings`,
      formula: 'OLS on Cooling subset',
    },
    {
      label: '% Difference vs Nominal β',
      value:
        reg?.percentErrorBetaPct !== null && reg?.percentErrorBetaPct !== undefined
          ? `${reg.percentErrorBetaPct >= 0 ? '+' : ''}${reg.percentErrorBetaPct.toFixed(2)}%`
          : '—',
      sub: `Simulated: ${analysis.simulatedCount} · User: ${analysis.userCount}`,
      formula: '[(β_exp − β_nom) / β_nom] × 100%',
    },
  ]

  return (
    <div className="space-y-5">
      <ThermistorGraphs analysis={analysis} solution={solution} />

      {reg && (
        <section
          aria-label="Thermistor experimental result"
          className="rounded-xl border border-lab-primary-border bg-lab-primary-soft/65 p-4 sm:p-5"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-lab-primary" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold text-lab-primary">Result Statement</h2>
              <p className="mt-1 text-sm leading-relaxed text-ink">
                From the linearized plot of <strong className="font-mono">ln(R)</strong> against{' '}
                <strong className="font-mono">1/T (K⁻¹)</strong> across{' '}
                <strong className="font-mono">{reg.pointCount}</strong> valid observations, the NTC thermistor material constant is{' '}
                <strong className="font-mono text-lab-primary">
                  β = {reg.betaKelvin.toFixed(1)} ± {reg.combinedBetaUncertaintyK.toFixed(1)} K
                </strong>
                {' ('}
                <span className="font-mono">R² = {reg.rSquared.toFixed(5)}</span>), reference resistance at 25 °C is{' '}
                <strong className="font-mono">{reg.extractedR0Ohm.toFixed(0)} Ω</strong>, and temperature coefficient at 25 °C is{' '}
                <strong className="font-mono">{reg.alphaAt25PctPerC.toFixed(2)} %/°C</strong>.
              </p>
            </div>
          </div>
        </section>
      )}

      <section aria-label="Thermistor physical parameters">
        <h2 className="mb-3 text-base font-bold text-ink">Calculated Thermistor Characteristics</h2>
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
