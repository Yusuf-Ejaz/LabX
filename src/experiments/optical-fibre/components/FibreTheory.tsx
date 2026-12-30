import { AlertTriangle, BookOpen, CheckSquare, Cpu, Wrench } from 'lucide-react'
import { FIBRE_MODEL_ASSUMPTIONS } from '../data/content'
import type { FibreAnalysisSummary } from '../physics/calculations'
import type { FibreOpticsSolution } from '../physics/fibreModel'

interface FibreTheoryProps {
  solution: FibreOpticsSolution
  analysis: FibreAnalysisSummary
}

export function FibreTheory({ solution, analysis }: FibreTheoryProps) {
  const reg = analysis.regression

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
        <div className="mb-3 flex items-center gap-2 text-lab-primary">
          <BookOpen className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-base font-bold text-ink">Theory &amp; Governing Equations</h2>
        </div>

        <p className="text-sm leading-relaxed text-ink-muted">
          An optical fibre guides light along a cylindrical dielectric core (<span className="font-mono font-semibold text-ink">n₁</span>)
          surrounded by a slightly lower-index cladding (<span className="font-mono font-semibold text-ink">n₂ &lt; n₁</span>) via{' '}
          <strong className="text-ink">Total Internal Reflection (TIR)</strong>. Only rays entering within the{' '}
          <strong className="text-ink">acceptance cone</strong> of half-angle <span className="font-mono font-semibold text-ink">θₐ</span> strike the core–cladding boundary at or above the critical angle{' '}
          <span className="font-mono font-semibold text-ink">θ_c = arcsin(n₂ / n₁)</span>.
        </p>

        <div className="my-4 space-y-2 rounded-lg border border-lab-primary-border bg-lab-primary-soft/60 p-4 text-center font-mono">
          <p className="text-sm font-bold text-lab-primary sm:text-base">
            NA = sin θₐ = √(n₁² − n₂²) &nbsp;(step-index fibre in air, n₀ = 1)
          </p>
          <p className="text-xs text-ink-muted">
            Far-field screen geometry: <strong className="text-ink">NA = D / √(D² + 4L²)</strong> &nbsp;·&nbsp;{' '}
            <strong className="text-ink">θₐ = arctan(D / 2L)</strong>
          </p>
          <p className="text-xs text-ink-muted">
            Linear slope method: <strong className="text-ink">D = (2 tan θₐ)·L</strong> &nbsp;⇒&nbsp;{' '}
            <strong className="text-ink">NA = m / √(m² + 4)</strong>
          </p>
        </div>

        <div className="rounded-lg border border-rule bg-panel-subtle p-3.5 text-xs text-ink-muted">
          <strong className="text-ink">Active Fibre Parameters:</strong>{' '}
          <span className="font-mono">n₁ = {solution.coreIndex.toFixed(3)}</span>,{' '}
          <span className="font-mono">n₂ = {solution.claddingIndex.toFixed(3)}</span> ·{' '}
          <span className="font-mono">Δ = {(solution.fractionalIndexDelta * 100).toFixed(2)}%</span> ·{' '}
          <span className="font-mono">θ_c = {solution.criticalAngleDeg.toFixed(2)}°</span> ·{' '}
          <span className="font-mono">NA_theory = {solution.numericalAperture.toFixed(4)}</span>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <div className="mb-3 flex items-center gap-2 text-lab-primary">
            <Wrench className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-base font-bold text-ink">Apparatus Required</h2>
          </div>
          <ul className="space-y-2 text-sm text-ink-muted">
            <li>• Diode laser source (typically 650 nm red, 5 mW Class IIIa or lower)</li>
            <li>• Step-index multimode optical fibre patch cable (e.g., PMMA 980 µm)</li>
            <li>• Fibre chuck mount and optical bench rail</li>
            <li>• Translating circular target screen with concentric mm scale</li>
            <li>• Metric steel rule (least count 0.5 mm)</li>
          </ul>
        </section>

        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <div className="mb-3 flex items-center gap-2 text-amber-600">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-base font-bold text-ink">Precautions</h2>
          </div>
          <ul className="space-y-2 text-sm text-ink-muted">
            <li>• Never look directly into the laser diode aperture or the emitting end of the optical fibre.</li>
            <li>• Keep the fibre end face cleanly cleaved and perpendicular to the optical axis for a circular spot.</li>
            <li>• Avoid sharp bends in the fibre cable, which leak higher-order guided modes and shrink effective NA.</li>
            <li>• Measure the spot diameter along two perpendicular axes in a real lab to verify circular symmetry.</li>
            <li>• Distinguish clearly between simulated readings and your own measured lab observations.</li>
          </ul>
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <div className="mb-3 flex items-center gap-2 text-lab-primary">
            <CheckSquare className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-base font-bold text-ink">Step-by-Step Procedure</h2>
          </div>
          <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-ink-muted">
            <li>Choose the step-index fibre type (default PMMA multimode) and laser wavelength (650 nm).</li>
            <li>Vary launch angle <span className="font-mono">θ_in</span> to observe the TIR-guided condition (<span className="font-mono">ϕ ≥ θ_c</span>) versus a leaky ray.</li>
            <li>Place the target screen at distance <span className="font-mono">L</span> (e.g., 15 mm) and record the output spot diameter <span className="font-mono">D</span>.</li>
            <li>Repeat across several distances (e.g., 15–50 mm) using the bench controls or add real measurements in the Observation Table.</li>
            <li>Open <strong className="text-ink">Graph &amp; Analysis</strong> to read the slope of <span className="font-mono">D</span> vs <span className="font-mono">L</span>, compute <span className="font-mono">NA</span> and <span className="font-mono">θₐ</span>, and verify agreement with <span className="font-mono">√(n₁² − n₂²)</span>.</li>
            <li>Export your lab record to CSV (which tags each row as <span className="font-mono">Simulated</span> or <span className="font-mono">User Entered</span>).</li>
          </ol>
        </section>

        <section className="rounded-xl border border-lab-primary-border bg-lab-primary-soft/50 p-5 shadow-xs">
          <h2 className="text-base font-bold text-lab-primary">Experimental Result</h2>
          {reg ? (
            <div className="mt-3 space-y-2 text-sm text-ink">
              <p>
                From OLS regression across <strong className="font-mono">{reg.pointCount}</strong> observations ({analysis.simulatedCount} simulated, {analysis.userCount} user-entered):
              </p>
              <p className="rounded-lg border border-lab-primary-border bg-panel p-3 text-center font-mono text-lg font-bold text-lab-primary tabular-nums">
                NA = {reg.naFromSlope.toFixed(3)} ± {reg.combinedNaUncertainty.toFixed(3)} &nbsp;|&nbsp; θₐ = {reg.acceptanceAngleDeg.toFixed(2)}°
              </p>
              <p className="text-xs text-ink-muted">
                Theoretical <span className="font-mono">√(n₁² − n₂²) = {solution.numericalAperture.toFixed(3)}</span> ·{' '}
                <span className="font-mono">R² = {reg.rSquared.toFixed(5)}</span>
                {reg.percentErrorVsTheory !== null && (
                  <> · Difference: <span className="font-mono">{reg.percentErrorVsTheory >= 0 ? '+' : ''}{reg.percentErrorVsTheory.toFixed(2)}%</span></>
                )}
              </p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-ink-muted">
              Record at least two readings at distinct screen distances <span className="font-mono">L</span> (or run the simulated sweep) to generate your numerical aperture and acceptance angle result here.
            </p>
          )}
        </section>
      </div>

      <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
        <div className="mb-3 flex items-center gap-2 text-lab-primary">
          <Cpu className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-base font-bold text-ink">Physical Model Assumptions</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FIBRE_MODEL_ASSUMPTIONS.map((item) => (
            <div key={item.id} className="rounded-lg border border-rule bg-panel-subtle p-3.5">
              <h3 className="text-xs font-bold text-ink">{item.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">{item.statement}</p>
              <p className="mt-1.5 text-[11px] font-semibold text-lab-primary">{item.impact}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
