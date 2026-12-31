import { CheckCircle2 } from 'lucide-react'
import type { EnergyGapAnalysisSummary } from '../physics/calculations'
import type { EnergyGapSolution } from '../physics/energyGapModel'
import { EnergyGapGraphs } from './EnergyGapGraphs'

interface EnergyGapAnalysisProps {
  analysis: EnergyGapAnalysisSummary
  solution: EnergyGapSolution
  materialLabel: string
  referenceEgEv: number
}

export function EnergyGapAnalysis({
  analysis,
  solution,
  materialLabel,
  referenceEgEv,
}: EnergyGapAnalysisProps) {
  const reg = analysis.regression

  const cards = [
    {
      label: 'Energy Gap, Eg (eV)',
      value: reg
        ? `${reg.energyGapEv.toFixed(3)} ± ${reg.energyGapUncertaintyEv.toFixed(3)} eV`
        : '—',
      sub: reg
        ? `Model reference (${materialLabel}): ${referenceEgEv.toFixed(2)} eV`
        : 'Record ≥ 2 distinct temperatures',
      formula: 'Eg = (2 kB × slope) / e',
    },
    {
      label: 'Energy Gap, Eg (Joules)',
      value: reg ? `${reg.energyGapJ.toExponential(3)} J` : '—',
      sub: 'Using e = 1.602176634 × 10⁻¹⁹ J/eV',
      formula: 'Eg = 2 kB × slope (SI)',
    },
    {
      label: 'OLS Slope (ln R vs 1/T)',
      value: reg ? `${reg.slopeKelvin.toFixed(1)} K` : '—',
      sub: reg
        ? `Scaled slope: ${(reg.slopeKelvin / 1000).toFixed(3)} per 10⁻³ K⁻¹`
        : 'Positive linear slope expected',
      formula: 'slope = Eg / (2 kB)',
    },
    {
      label: 'Intercept ln(R₀) & Constant R₀',
      value: reg ? `ln(R₀) = ${reg.intercept.toFixed(3)}` : '—',
      sub: reg ? `R₀ = ${reg.r0ConstantOhm.toExponential(2)} Ω` : 'Pre-exponential constant',
      formula: 'ln(R) = ln(R₀) + (Eg / 2kB)(1/T)',
    },
    {
      label: 'Linearity (R²)',
      value: reg ? reg.rSquared.toFixed(5) : '—',
      sub: reg ? `Across ${reg.pointCount} valid points` : 'Needs ≥ 2 points',
      formula: 'Ideal intrinsic law ⇒ R² → 1',
    },
    {
      label: '% Error vs Model Reference',
      value:
        reg?.percentErrorPct !== null && reg?.percentErrorPct !== undefined
          ? `${reg.percentErrorPct >= 0 ? '+' : ''}${reg.percentErrorPct.toFixed(2)}%`
          : '—',
      sub: `Simulated: ${analysis.simulatedCount} · User: ${analysis.userCount}`,
      formula: '[(Eg,exp − Eg,ref) / Eg,ref] × 100%',
    },
  ]

  return (
    <div className="space-y-5">
      <EnergyGapGraphs analysis={analysis} solution={solution} />

      {reg && (
        <section
          aria-label="Semiconductor energy gap result"
          className="rounded-xl border border-lab-primary-border bg-lab-primary-soft/65 p-4 sm:p-5"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-lab-primary" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold text-lab-primary">Result Statement</h2>
              <p className="mt-1 text-sm leading-relaxed text-ink">
                From the linearized plot of <strong className="font-mono">ln(R)</strong> against{' '}
                <strong className="font-mono">1/T (K⁻¹)</strong> across{' '}
                <strong className="font-mono">{reg.pointCount}</strong> valid observations for{' '}
                <strong>{materialLabel}</strong>, the experimental forbidden energy gap is{' '}
                <strong className="font-mono text-lab-primary">
                  Eg = {reg.energyGapEv.toFixed(3)} ± {reg.energyGapUncertaintyEv.toFixed(3)} eV
                </strong>
                {' ('}
                <span className="font-mono">{reg.energyGapJ.toExponential(3)} J</span>,{' '}
                <span className="font-mono">R² = {reg.rSquared.toFixed(5)}</span>
                {reg.percentErrorPct !== null
                  ? `, ${reg.percentErrorPct >= 0 ? '+' : ''}${reg.percentErrorPct.toFixed(2)}% vs model reference ${referenceEgEv.toFixed(2)} eV`
                  : ''}
                ).
              </p>
            </div>
          </div>
        </section>
      )}

      <section aria-label="Calculated energy gap parameters">
        <h2 className="mb-3 text-base font-bold text-ink">Calculated Energy-Gap Parameters</h2>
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
