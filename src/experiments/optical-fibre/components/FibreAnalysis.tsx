import { CheckCircle2 } from 'lucide-react'
import type { FibreAnalysisSummary } from '../physics/calculations'
import type { FibreOpticsSolution } from '../physics/fibreModel'
import { FibreGraphs } from './FibreGraphs'

interface FibreAnalysisProps {
  analysis: FibreAnalysisSummary
  solution: FibreOpticsSolution
}

export function FibreAnalysis({ analysis, solution }: FibreAnalysisProps) {
  const reg = analysis.regression

  const cards = [
    {
      label: 'Theoretical NA (Refractive Indices)',
      value: solution.numericalAperture.toFixed(4),
      sub: `n₁ = ${solution.coreIndex.toFixed(3)}, n₂ = ${solution.claddingIndex.toFixed(3)} in air (n₀=1.000)`,
      formula: 'NA = √(n₁² − n₂²)',
    },
    {
      label: 'Experimental NA (Mean of Table)',
      value: analysis.meanNa !== null ? analysis.meanNa.toFixed(4) : '—',
      sub:
        analysis.stdDevNa !== null
          ? `SD: ±${analysis.stdDevNa.toFixed(4)} (${analysis.rows.length} rows)`
          : 'Record ≥ 1 measurement to average',
      formula: 'NA = sin θₐ = D / √(D² + 4L²)',
    },
    {
      label: 'OLS Fit NA (from D vs L Slope)',
      value: reg ? `${reg.naFromSlope.toFixed(4)} ± ${reg.combinedNaUncertainty.toFixed(4)}` : '—',
      sub: reg ? `R² = ${reg.rSquared.toFixed(5)} · slope m = ${reg.slope.toFixed(3)}` : 'Record ≥ 2 distinct L values',
      formula: 'NA = m / √(m² + 4)',
    },
    {
      label: 'Acceptance Half-Angle, θₐ',
      value: reg
        ? `${reg.acceptanceAngleDeg.toFixed(2)}° ± ${reg.angleUncertaintyDeg.toFixed(2)}°`
        : `${solution.acceptanceAngleDeg.toFixed(2)}° (theory)`,
      sub: `Full cone divergence: 2θₐ = ${(reg ? 2 * reg.acceptanceAngleDeg : solution.fullConeAngleDeg).toFixed(2)}°`,
      formula: 'θₐ = arcsin(NA) = arctan(D / 2L)',
    },
    {
      label: 'Core–Cladding Critical Angle, θc',
      value: `${solution.criticalAngleDeg.toFixed(2)}°`,
      sub: `Relative index difference Δ = ${(solution.fractionalIndexDelta * 100).toFixed(2)}%`,
      formula: 'θc = arcsin(n₂ / n₁)',
    },
    {
      label: 'Error vs Theoretical NA',
      value:
        reg?.percentErrorVsTheory !== null && reg?.percentErrorVsTheory !== undefined
          ? `${reg.percentErrorVsTheory >= 0 ? '+' : ''}${reg.percentErrorVsTheory.toFixed(2)}%`
          : '—',
      sub: `Simulated: ${analysis.simulatedCount} · User Entered: ${analysis.userCount}`,
      formula: '[(NA_OLS − NA_theory) / NA_theory] × 100%',
    },
  ]

  return (
    <div className="space-y-5">
      <FibreGraphs analysis={analysis} solution={solution} />

      {reg && (
        <section
          aria-label="Optical fibre experimental result"
          className="rounded-xl border border-lab-primary-border bg-lab-primary-soft/65 p-4 sm:p-5"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-lab-primary" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold text-lab-primary">Result Statement</h2>
              <p className="mt-1 text-sm leading-relaxed text-ink">
                From linear regression of spot diameter <strong className="font-mono">D</strong> against screen distance{' '}
                <strong className="font-mono">L</strong> across <strong className="font-mono">{reg.pointCount}</strong> readings (
                {analysis.simulatedCount} simulated, {analysis.userCount} user-entered), the numerical aperture is{' '}
                <strong className="font-mono text-lab-primary">
                  NA = {reg.naFromSlope.toFixed(3)} ± {reg.combinedNaUncertainty.toFixed(3)}
                </strong>{' '}
                and acceptance half-angle is{' '}
                <strong className="font-mono text-lab-primary">
                  θₐ = {reg.acceptanceAngleDeg.toFixed(2)}° ± {reg.angleUncertaintyDeg.toFixed(2)}°
                </strong>
                . This compares with the theoretical step-index value{' '}
                <span className="font-mono font-semibold">
                  √(n₁² − n₂²) = {solution.numericalAperture.toFixed(3)}
                </span>{' '}
                (<span className="font-mono">R² = {reg.rSquared.toFixed(5)}</span>).
              </p>
            </div>
          </div>
        </section>
      )}

      <section aria-label="Optical fibre calculation cards">
        <h2 className="mb-3 text-base font-bold text-ink">Numerical Aperture &amp; Guidance Calculations</h2>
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
