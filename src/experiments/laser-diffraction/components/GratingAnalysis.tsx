import { CheckCircle2 } from 'lucide-react'
import type { GratingAnalysisSummary } from '../physics/calculations'
import type { GratingOpticsSolution } from '../physics/gratingModel'
import { SinThetaGraph } from './SinThetaGraph'

interface GratingAnalysisProps {
  analysis: GratingAnalysisSummary
  solution: GratingOpticsSolution
}

export function GratingAnalysis({ analysis, solution }: GratingAnalysisProps) {
  const reg = analysis.regression

  const cards = [
    {
      label: 'Mean Wavelength (nm)',
      value: analysis.meanWavelengthNm !== null ? `${analysis.meanWavelengthNm.toFixed(1)} nm` : '—',
      sub:
        analysis.meanUncertaintyNm !== null
          ? `±${analysis.meanUncertaintyNm.toFixed(1)} nm (inst.) · ${analysis.validRows.length} valid n≥1 rows`
          : 'Record ≥ 1 valid higher-order reading (n ≥ 1)',
      formula: 'λ = (2.54 × sinθ) / (nN) cm',
    },
    {
      label: 'Mean Wavelength (cm & m)',
      value:
        analysis.meanWavelengthCm !== null
          ? `${analysis.meanWavelengthCm.toExponential(4)} cm`
          : '—',
      sub:
        analysis.meanWavelengthM !== null
          ? `${analysis.meanWavelengthM.toExponential(4)} m`
          : 'Consistent SI / centimetre conversions',
      formula: '1 nm = 10⁻⁷ cm = 10⁻⁹ m',
    },
    {
      label: 'OLS Fit Wavelength (Slope × g)',
      value: reg ? `${reg.wavelengthNm.toFixed(1)} ± ${reg.combinedUncertaintyNm.toFixed(1)} nm` : '—',
      sub: reg ? `Slope m = ${reg.slope.toFixed(4)} · R² = ${reg.rSquared.toFixed(5)}` : 'Record ≥ 2 orders for active grating N',
      formula: 'λ_OLS = m · g',
    },
    {
      label: 'Grating Element, g',
      value: `${solution.gratingElementCm.toExponential(4)} cm`,
      sub: `${solution.gratingElementUm.toFixed(3)} µm · ${solution.gratingElementM.toExponential(4)} m`,
      formula: 'g = 2.54 / N cm',
    },
    {
      label: 'Difference vs Nominal Source',
      value:
        analysis.percentErrorMeanVsSource !== null
          ? `${analysis.percentErrorMeanVsSource >= 0 ? '+' : ''}${analysis.percentErrorMeanVsSource.toFixed(2)}%`
          : '—',
      sub: `Nominal laser source: ${solution.wavelengthNm.toFixed(1)} nm`,
      formula: '[(λ_mean − λ_nom) / λ_nom] × 100%',
    },
    {
      label: 'Maximum Observable Order',
      value: `n = ±${solution.maxOrder}`,
      sub: `g / λ = ${(solution.gratingElementCm / solution.wavelengthCm).toFixed(2)}`,
      formula: 'n_max = ⌊g / λ⌋ (requires sinθ < 1)',
    },
  ]

  return (
    <div className="space-y-5">
      <SinThetaGraph analysis={analysis} solution={solution} />

      {analysis.meanWavelengthNm !== null && (
        <section
          aria-label="Laser wavelength experimental result"
          className="rounded-xl border border-lab-primary-border bg-lab-primary-soft/65 p-4 sm:p-5"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-lab-primary" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold text-lab-primary">Result Statement</h2>
              <p className="mt-1 text-sm leading-relaxed text-ink">
                Using a transmission diffraction grating of{' '}
                <strong className="font-mono">{solution.linesPerInch.toLocaleString()} lines/inch</strong> (
                <span className="font-mono">g = {solution.gratingElementCm.toExponential(4)} cm</span>) across{' '}
                <strong className="font-mono">{analysis.validRows.length}</strong> valid higher-order observation
                {analysis.validRows.length === 1 ? '' : 's'}, the mean wavelength of the laser is{' '}
                <strong className="font-mono text-lab-primary">
                  λ = {analysis.meanWavelengthNm.toFixed(1)} nm
                </strong>{' '}
                (<span className="font-mono">{analysis.meanWavelengthCm?.toExponential(4)} cm</span> ={' '}
                <span className="font-mono">{analysis.meanWavelengthM?.toExponential(4)} m</span>).
                {reg && (
                  <>
                    {' '}OLS slope of sinθ vs n gives{' '}
                    <span className="font-mono font-semibold">
                      {reg.wavelengthNm.toFixed(1)} ± {reg.combinedUncertaintyNm.toFixed(1)} nm
                    </span>{' '}
                    (<span className="font-mono">R² = {reg.rSquared.toFixed(5)}</span>).
                  </>
                )}
              </p>
            </div>
          </div>
        </section>
      )}

      <section aria-label="Calculated wavelength parameters">
        <h2 className="mb-3 text-base font-bold text-ink">Wavelength &amp; Grating Calculations</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((c) => (
            <div key={c.label} className="rounded-xl border border-rule bg-panel p-4 shadow-xs">
              <p className="text-xs font-semibold text-ink-muted">{c.label}</p>
              <p className="mt-1.5 font-mono text-xl font-bold text-ink tabular-nums">{c.value}</p>
              <p className="mt-1 text-xs text-ink-muted">{c.sub}</p>
              <div className="mt-2.5 rounded bg-panel-subtle px-2 py-1 font-mono text-[10px] text-lab-primary">
                {c.formula}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Comparison across diffraction orders */}
      {analysis.orderComparison.length > 0 && (
        <section className="rounded-xl border border-rule bg-panel shadow-xs">
          <div className="border-b border-rule px-4 py-3">
            <h3 className="text-sm font-bold text-ink">Comparison Across Diffraction Orders</h3>
            <p className="text-xs text-ink-muted">
              Higher orders appear farther from the central maximum because sinθ = n(λ/g) increases linearly with n.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-rule bg-panel-subtle font-mono text-[11px] font-semibold text-ink-muted">
                  <th className="px-4 py-2">Order (n)</th>
                  <th className="px-4 py-2">Readings</th>
                  <th className="px-4 py-2">Mean sinθ</th>
                  <th className="px-4 py-2">Mean Angle θ (°)</th>
                  <th className="px-4 py-2">Mean λ (nm)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule font-mono tabular-nums">
                {analysis.orderComparison.map((item) => (
                  <tr key={item.order}>
                    <td className="px-4 py-2 font-bold text-lab-primary">n = ±{item.order}</td>
                    <td className="px-4 py-2">{item.count}</td>
                    <td className="px-4 py-2">{item.meanSinTheta.toFixed(4)}</td>
                    <td className="px-4 py-2">{item.meanAngleDeg.toFixed(2)}°</td>
                    <td className="px-4 py-2 font-semibold text-ink">{item.meanWavelengthNm.toFixed(1)} nm</td>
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
