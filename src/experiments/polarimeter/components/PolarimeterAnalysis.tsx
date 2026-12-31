import { CheckCircle2 } from 'lucide-react'
import type { PolarimeterAnalysisSummary } from '../physics/calculations'
import type { PolarimeterSolution } from '../physics/polarimeterModel'
import { PolarimeterGraphs } from './PolarimeterGraphs'

interface PolarimeterAnalysisProps {
  analysis: PolarimeterAnalysisSummary
  solution: PolarimeterSolution
  solutionLabel: string
  referenceS: number
}

export function PolarimeterAnalysis({
  analysis,
  solution,
  solutionLabel,
  referenceS,
}: PolarimeterAnalysisProps) {
  const reg = analysis.regression

  const cards = [
    {
      label: 'Specific Rotation, S (OLS)',
      value: reg
        ? `${reg.specificRotation >= 0 ? '+' : ''}${reg.specificRotation.toFixed(2)} ± ${reg.uncertainty.toFixed(2)}°`
        : '—',
      sub: reg ? `Ref (${solutionLabel}): ${referenceS >= 0 ? '+' : ''}${referenceS.toFixed(1)}°` : 'Record ≥ 2 concentrations',
      formula: 'S = slope / l (deg·dm⁻¹·cm³/g)',
    },
    {
      label: 'Mean Trial Specific Rotation',
      value: reg?.meanSpecificRotation !== null && reg?.meanSpecificRotation !== undefined
        ? `${reg.meanSpecificRotation >= 0 ? '+' : ''}${reg.meanSpecificRotation.toFixed(2)}°`
        : '—',
      sub: 'Arithmetic mean across c > 0 rows',
      formula: 'Sᵢ = θᵢ / (lᵢ · cᵢ)',
    },
    {
      label: 'Optical Rotation Slope',
      value: reg ? `${reg.slopeDegPerConc.toFixed(1)} °/(g/cm³)` : '—',
      sub: `Tube length l = ${solution.tubeLengthDm.toFixed(2)} dm`,
      formula: 'dθ / dc = S · l',
    },
    {
      label: 'Zero Intercept (θ at c = 0)',
      value: reg ? `${reg.interceptDeg.toFixed(2)}°` : '—',
      sub: 'Should be ≈ 0.0° after subtracting θ₀',
      formula: 'θ = (S·l)·c + intercept',
    },
    {
      label: 'Linearity (R²)',
      value: reg ? reg.rSquared.toFixed(5) : '—',
      sub: reg ? `Across ${reg.pointCount} valid points` : 'Needs ≥ 2 points',
      formula: "Biot's Law ⇒ R² → 1",
    },
    {
      label: '% Difference vs Reference S',
      value:
        reg?.percentErrorPct !== null && reg?.percentErrorPct !== undefined
          ? `${reg.percentErrorPct >= 0 ? '+' : ''}${reg.percentErrorPct.toFixed(2)}%`
          : '—',
      sub: `Simulated: ${analysis.simulatedCount} · User: ${analysis.userCount}`,
      formula: '[(S_exp − S_ref) / |S_ref|] × 100%',
    },
  ]

  return (
    <div className="space-y-5">
      <PolarimeterGraphs analysis={analysis} solution={solution} />

      {reg && (
        <section
          aria-label="Polarimeter experimental result"
          className="rounded-xl border border-lab-primary-border bg-lab-primary-soft/65 p-4 sm:p-5"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-lab-primary" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold text-lab-primary">Result Statement</h2>
              <p className="mt-1 text-sm leading-relaxed text-ink">
                From the linear plot of optical rotation <strong className="font-mono">θ (°)</strong> against concentration{' '}
                <strong className="font-mono">c (g/cm³)</strong> across <strong className="font-mono">{reg.pointCount}</strong> observations for{' '}
                <strong>{solutionLabel}</strong>, the specific rotation is{' '}
                <strong className="font-mono text-lab-primary">
                  S = {reg.specificRotation >= 0 ? '+' : ''}{reg.specificRotation.toFixed(2)} ± {reg.uncertainty.toFixed(2)}° dm⁻¹ (g/cm³)⁻¹
                </strong>
                {' ('}
                <span className="font-mono">R² = {reg.rSquared.toFixed(5)}</span>
                {reg.percentErrorPct !== null
                  ? `, ${reg.percentErrorPct >= 0 ? '+' : ''}${reg.percentErrorPct.toFixed(2)}% vs model reference`
                  : ''}
                ).
              </p>
            </div>
          </div>
        </section>
      )}

      <section aria-label="Polarimeter calculated parameters">
        <h2 className="mb-3 text-base font-bold text-ink">Calculated Optical Rotation Parameters</h2>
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
