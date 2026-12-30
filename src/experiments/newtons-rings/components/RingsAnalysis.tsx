import { CheckCircle2 } from 'lucide-react'
import type { RingsAnalysisSummary } from '../physics/calculations'
import { DiameterSquaredGraph } from './DiameterSquaredGraph'

interface RingsAnalysisProps {
  analysis: RingsAnalysisSummary
  wavelengthNm: number
  nominalRadiusCm: number
}

export function RingsAnalysis({
  analysis,
  wavelengthNm,
  nominalRadiusCm,
}: RingsAnalysisProps) {
  const reg = analysis.regression

  const metrics = [
    {
      label: 'Radius of Curvature, R (OLS)',
      value: reg ? `${reg.radiusCm.toFixed(2)} ± ${reg.combinedUncertaintyCm.toFixed(2)} cm` : '—',
      sub: reg
        ? `${reg.radiusM.toFixed(4)} m · Rel. uncert: ±${reg.relativeUncertaintyPct.toFixed(2)}%`
        : 'Record ≥ 2 dark rings with distinct n',
      formula: 'R = slope / (4λ)',
    },
    {
      label: 'Least-Squares Slope, m',
      value: reg ? `${reg.slopeMm2PerRing.toFixed(4)} mm²/ring` : '—',
      sub: reg
        ? `Expected: ${analysis.expectedSlopeMm2PerRing.toFixed(4)} mm²/ring · R² = ${reg.rSquared.toFixed(5)}`
        : 'From linear regression of Dₙ² vs n',
      formula: 'm = Σ(n−n̄)(Dₙ²−D̄²) / Σ(n−n̄)²',
    },
    {
      label: 'y-Intercept, c (Zero Check)',
      value: reg ? `${reg.interceptMm2.toFixed(3)} mm²` : '—',
      sub: reg?.interceptStdErrorMm2 !== null && reg?.interceptStdErrorMm2 !== undefined
        ? `SE: ±${reg.interceptStdErrorMm2.toFixed(3)} mm² (ideal ≈ 0)`
        : 'Ideal point contact gives c = 0',
      formula: 'Dₙ² = m·n + c',
    },
    {
      label: 'Difference-Pair Method Mean R',
      value: analysis.meanPairRadiusCm !== null ? `${analysis.meanPairRadiusCm.toFixed(2)} cm` : '—',
      sub:
        analysis.pairEstimates.length > 0
          ? `Across ${analysis.pairEstimates.length} paired interval(s)`
          : 'Record ≥ 2 rings to pair Dₙ₊ₚ² − Dₙ²',
      formula: 'R = (Dₙ₊ₚ² − Dₙ²) / (4pλ)',
    },
    {
      label: 'Single-Ring Mean R',
      value: analysis.meanSingleRadiusCm !== null ? `${analysis.meanSingleRadiusCm.toFixed(2)} cm` : '—',
      sub: 'Simple average of individual Dₙ² / (4nλ)',
      formula: 'Rₙ = Dₙ² / (4nλ)',
    },
    {
      label: 'Error vs Nominal Lens R',
      value:
        reg?.percentErrorVsNominal !== null && reg?.percentErrorVsNominal !== undefined
          ? `${reg.percentErrorVsNominal >= 0 ? '+' : ''}${reg.percentErrorVsNominal.toFixed(2)}%`
          : '—',
      sub: `Nominal bench lens: ${nominalRadiusCm.toFixed(1)} cm (${(nominalRadiusCm / 100).toFixed(2)} m)`,
      formula: '[(R_exp − R_nom) / R_nom] × 100%',
    },
  ]

  return (
    <div className="space-y-5">
      <DiameterSquaredGraph
        analysis={analysis}
        wavelengthNm={wavelengthNm}
        nominalRadiusCm={nominalRadiusCm}
      />

      {/* Result Summary Banner */}
      {reg && (
        <section
          aria-label="Final experimental result"
          className="rounded-xl border border-lab-primary-border bg-lab-primary-soft/65 p-4 sm:p-5"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-lab-primary" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold text-lab-primary">Result Statement</h2>
              <p className="mt-1 text-sm leading-relaxed text-ink">
                Using monochromatic light of wavelength{' '}
                <strong className="font-mono">λ = {wavelengthNm.toFixed(1)} nm</strong> and least-squares regression across{' '}
                <strong className="font-mono">{reg.pointCount}</strong> dark interference rings, the radius of curvature of the plano-convex lens is{' '}
                <strong className="font-mono text-lab-primary">
                  R = {reg.radiusCm.toFixed(2)} ± {reg.combinedUncertaintyCm.toFixed(2)} cm
                </strong>{' '}
                (<span className="font-mono">{reg.radiusM.toFixed(4)} ± {(reg.combinedUncertaintyCm / 100).toFixed(4)} m</span>), with correlation{' '}
                <span className="font-mono font-semibold">R² = {reg.rSquared.toFixed(5)}</span>.
              </p>
              <p className="mt-1.5 text-xs text-ink-muted">
                Uncertainty breakdown: Instrument least-count propagation{' '}
                <span className="font-mono">±{reg.instrumentUncertaintyCm.toFixed(2)} cm</span>
                {reg.statisticalUncertaintyCm !== null && (
                  <>
                    {' '}· Statistical slope SE{' '}
                    <span className="font-mono">±{reg.statisticalUncertaintyCm.toFixed(2)} cm</span>
                  </>
                )}{' '}
                (combined in quadrature).
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Calculated Parameters Grid */}
      <section aria-label="Calculated optical parameters">
        <h2 className="mb-3 text-base font-bold text-ink">Least-Squares &amp; Formula Calculations</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {metrics.map((m) => (
            <div key={m.label} className="rounded-xl border border-rule bg-panel p-4 shadow-xs">
              <p className="text-xs font-semibold text-ink-muted">{m.label}</p>
              <p className="mt-1.5 font-mono text-xl font-bold text-ink tabular-nums">{m.value}</p>
              <p className="mt-1 text-xs text-ink-muted">{m.sub}</p>
              <div className="mt-2.5 rounded bg-panel-subtle px-2 py-1 font-mono text-[10px] text-lab-primary">
                {m.formula}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Ring-Pair Difference Method Breakdown */}
      {analysis.pairEstimates.length > 0 && (
        <section className="rounded-xl border border-rule bg-panel shadow-xs">
          <div className="border-b border-rule px-4 py-3">
            <h3 className="text-sm font-bold text-ink">Difference Method Cross-Check (Half-Split Ring Pairs)</h3>
            <p className="text-xs text-ink-muted">
              Eliminates zero-error and slight elastic flattening at the point of contact using R = (Dₙ₊ₚ² − Dₙ²) / (4pλ)
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-rule bg-panel-subtle font-mono text-[11px] font-semibold text-ink-muted">
                  <th className="px-4 py-2">Ring Pair (n₁, n₂)</th>
                  <th className="px-4 py-2">p = n₂ − n₁</th>
                  <th className="px-4 py-2">D₂² − D₁² (mm²)</th>
                  <th className="px-4 py-2">Calculated R (cm)</th>
                  <th className="px-4 py-2">Propagated ±δR (cm)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule font-mono tabular-nums">
                {analysis.pairEstimates.map((pair) => (
                  <tr key={`${pair.n1}-${pair.n2}`}>
                    <td className="px-4 py-2 font-semibold text-ink">({pair.n1}, {pair.n2})</td>
                    <td className="px-4 py-2">{pair.p}</td>
                    <td className="px-4 py-2">{pair.diffSqMm2.toFixed(3)}</td>
                    <td className="px-4 py-2 font-bold text-lab-primary">{pair.radiusCm.toFixed(2)}</td>
                    <td className="px-4 py-2 text-ink-muted">±{pair.uncertaintyCm.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  )
}
