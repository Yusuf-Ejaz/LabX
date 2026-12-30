import { AlertTriangle, BookOpen, CheckSquare, Cpu, Wrench } from 'lucide-react'
import { PHOTO_MODEL_ASSUMPTIONS } from '../data/content'
import type { PhotoelectricAnalysisSummary } from '../physics/calculations'
import type { PhotoelectricSolution } from '../physics/photoelectricModel'
import { ACCEPTED_PLANCK_JS, ELEMENTARY_CHARGE_C } from '../physics/photoelectricPresets'
import { PhotocellDiagram } from './PhotocellDiagram'
import { StoppingPotentialGraph } from './StoppingPotentialGraph'

interface PhotocellTheoryProps {
  solution: PhotoelectricSolution
  analysis: PhotoelectricAnalysisSummary
  onOpenObservations: () => void
  onOpenViva: () => void
}

export function PhotocellTheory({
  solution,
  analysis,
  onOpenObservations,
  onOpenViva,
}: PhotocellTheoryProps) {
  const reg = analysis.regression

  return (
    <div className="space-y-5">
      {/* 1. Aim & 2. Apparatus */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <h2 className="text-base font-bold text-ink">1. Aim</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            To determine <strong className="text-ink">Planck&apos;s constant (h)</strong> and the photocathode work function (<strong className="font-mono text-ink">φ</strong>) using a vacuum photocell and the photoelectric effect.
          </p>
        </section>

        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <div className="mb-2 flex items-center gap-2 text-lab-primary">
            <Wrench className="h-4 w-4" aria-hidden="true" />
            <h2 className="text-base font-bold text-ink">2. Apparatus Required</h2>
          </div>
          <ul className="space-y-1.5 text-sm text-ink-muted">
            <li>• Evacuated quartz photocell (photosensitive cathode C &amp; collector anode A)</li>
            <li>• Monochromatic light sources / optical filters (Blue, Green, Orange, Red)</li>
            <li>• Variable reversible DC power supply (−2.00 V to +2.00 V)</li>
            <li>• Digital voltmeter (least count 0.01 V)</li>
            <li>• Sensitive microammeter (least count 0.01 µA)</li>
          </ul>
        </section>
      </div>

      {/* 3. Theory & 4. Einstein Equation */}
      <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
        <div className="mb-3 flex items-center gap-2 text-lab-primary">
          <BookOpen className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-base font-bold text-ink">3. Theory &amp; 4. Einstein&apos;s Photoelectric Equation</h2>
        </div>

        <p className="text-sm leading-relaxed text-ink-muted">
          When light of frequency <span className="font-mono font-semibold text-ink">ν</span> falls on a photosensitive cathode, each photon transfers energy <span className="font-mono font-semibold text-ink">hν</span> to a single electron. Part of this energy overcomes the surface work function <span className="font-mono font-semibold text-ink">φ</span>, and the remainder appears as maximum kinetic energy <span className="font-mono font-semibold text-ink">Kmax</span>. Below the <strong className="text-ink">threshold frequency ν₀ = φ/h</strong>, emission stops completely regardless of brightness.
        </p>

        <div className="my-4 space-y-2 rounded-lg border border-lab-primary-border bg-lab-primary-soft/60 p-4 text-center font-mono">
          <p className="text-sm font-bold text-lab-primary sm:text-base">
            hν = φ + Kmax &nbsp;·&nbsp; Kmax = eVs &nbsp;⇒&nbsp; eVs = hν − φ
          </p>
          <p className="text-sm font-bold text-ink">
            Vs = (h / e)·ν − φ / e &nbsp;⇒&nbsp; h = e × slope
          </p>
          <p className="text-xs text-ink-muted">
            e = {ELEMENTARY_CHARGE_C} C &nbsp;·&nbsp; Reference h = {ACCEPTED_PLANCK_JS} J·s
          </p>
        </div>
      </section>

      {/* 5. Circuit Diagram */}
      <section className="space-y-2">
        <h2 className="text-base font-bold text-ink">5. Circuit Diagram</h2>
        <PhotocellDiagram solution={solution} compact />
      </section>

      {/* 6. Procedure & 7. Observation Table */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <div className="mb-3 flex items-center gap-2 text-lab-primary">
            <CheckSquare className="h-4 w-4" aria-hidden="true" />
            <h2 className="text-base font-bold text-ink">6. Experimental Procedure</h2>
          </div>
          <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-ink-muted">
            <li>Connect the photocell with the reversible DC supply, parallel voltmeter, and series microammeter.</li>
            <li>Select the Blue light source (<span className="font-mono">7.406×10¹⁴ Hz</span>) and observe positive photocurrent at +0.50 V.</li>
            <li>Gradually make the collector voltage negative (retarding) until the microammeter reads exactly <span className="font-mono">0.00 µA</span>. Record <span className="font-mono">Vs = |V|</span>.</li>
            <li>Repeat for Green (<span className="font-mono">6.00×10¹⁴ Hz</span>), Orange (<span className="font-mono">5.26×10¹⁴ Hz</span>), and Red (<span className="font-mono">4.68×10¹⁴ Hz</span>).</li>
            <li>Plot <span className="font-mono">Vs</span> (y-axis) versus <span className="font-mono">ν</span> (x-axis), measure the slope, and compute <span className="font-mono">h = e × slope</span>.</li>
            <li>Compare against the CODATA reference value and calculate percentage error.</li>
          </ol>
        </section>

        <section className="flex flex-col justify-between rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <div>
            <h2 className="text-base font-bold text-ink">7. Observation Table Summary</h2>
            <p className="mt-2 text-sm text-ink-muted">
              Current table stores <strong className="font-mono text-ink">{analysis.rows.length}</strong> observation{analysis.rows.length === 1 ? '' : 's'} ({analysis.simulatedCount} simulated, {analysis.userCount} user-entered).
            </p>
            <p className="mt-2 text-xs text-ink-muted">
              Columns: Source · Colour · Frequency (Hz) · Applied Voltage (V) · Stopping Potential Vs (V) · Calculated h (J·s).
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onOpenObservations}
              className="rounded-lg bg-lab-primary px-3.5 py-2 text-xs font-bold text-white hover:bg-lab-primary-hover"
            >
              Open Editable Observation Table
            </button>
            <button
              type="button"
              onClick={onOpenViva}
              className="rounded-lg border border-lab-primary-border bg-lab-primary-soft px-3.5 py-2 text-xs font-semibold text-lab-primary hover:bg-lab-primary hover:text-white"
            >
              13. Open Viva Voce Questions
            </button>
          </div>
        </section>
      </div>

      {/* 8. Sample Calculations */}
      <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
        <h2 className="text-base font-bold text-ink">8. Sample Calculation</h2>
        {reg ? (
          <div className="mt-3 space-y-1.5 rounded-lg border border-rule bg-panel-subtle p-3.5 font-mono text-xs text-ink">
            <p>slope = ΔVs / Δν = <strong>{reg.slopeVsPerHz.toExponential(4)} V·s</strong></p>
            <p>h_exp = e × slope = {ELEMENTARY_CHARGE_C.toExponential(4)} × {reg.slopeVsPerHz.toExponential(4)}</p>
            <p>h_exp = <strong>{reg.planckHJs.toExponential(4)} J·s</strong></p>
            <p>% Error = |h_exp − 6.626×10⁻³⁴| / 6.626×10⁻³⁴ × 100 = <strong>{reg.percentErrorPct.toFixed(2)}%</strong></p>
            <p>φ = −e × intercept = <strong>{reg.extractedWorkFunctionEv.toFixed(3)} eV</strong></p>
          </div>
        ) : (
          <p className="mt-3 text-sm text-ink-muted">
            Record at least two light colours (or click <strong>Record All 4 Colours</strong> on the workbench) to see live substituted slope calculations here.
          </p>
        )}
      </section>

      {/* 9. Graph */}
      <section className="space-y-2">
        <h2 className="text-base font-bold text-ink">9. Graph (Vs vs ν)</h2>
        <StoppingPotentialGraph analysis={analysis} solution={solution} compact />
      </section>

      {/* 10. Result */}
      <section className="rounded-xl border border-lab-primary-border bg-lab-primary-soft/50 p-5 shadow-xs">
        <h2 className="text-base font-bold text-lab-primary">10. Result</h2>
        {reg ? (
          <div className="mt-3 space-y-2 text-sm text-ink">
            <p>Experimentally determined Planck&apos;s constant:</p>
            <p className="rounded-lg border border-lab-primary-border bg-panel p-3 text-center font-mono text-lg font-bold text-lab-primary tabular-nums">
              h = {(reg.planckHJs / 1e-34).toFixed(3)} × 10⁻³⁴ J·s
            </p>
            <p className="font-mono text-xs text-ink-muted">
              Accepted: 6.626 × 10⁻³⁴ J·s · % Error: {reg.percentErrorPct.toFixed(2)}% · φ = {reg.extractedWorkFunctionEv.toFixed(2)} eV
            </p>
          </div>
        ) : (
          <p className="mt-3 text-sm text-ink-muted">
            Complete measurements across at least two frequencies to generate your final result.
          </p>
        )}
      </section>

      {/* 11. Precautions & 12. Sources of Error */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <div className="mb-3 flex items-center gap-2 text-amber-600">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <h2 className="text-base font-bold text-ink">11. Precautions</h2>
          </div>
          <ul className="space-y-2 text-sm text-ink-muted">
            <li>• Shield the photocell from stray room light in real experiments to minimize background current.</li>
            <li>• Ensure the correct polarity is applied when searching for the retarding stopping potential.</li>
            <li>• Approach the zero-current point slowly in fine 0.01 V steps for accurate Vs readings.</li>
            <li>• Use narrow-band spectral filters of accurately known frequency.</li>
          </ul>
        </section>

        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <h2 className="mb-3 text-base font-bold text-ink">12. Sources of Error</h2>
          <ul className="space-y-2 text-sm text-ink-muted">
            <li>• Finite filter bandwidth causing a spread of incident frequencies around the nominal value.</li>
            <li>• Tiny reverse photoemission from the collector anode and dark current in real tubes.</li>
            <li>• Voltmeter least-count rounding (±0.01 V) shifting the fitted slope slightly.</li>
            <li>• Surface contamination or contact potential difference between cathode and anode materials.</li>
          </ul>
        </section>
      </div>

      {/* Model Assumptions */}
      <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
        <div className="mb-3 flex items-center gap-2 text-lab-primary">
          <Cpu className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-base font-bold text-ink">Simulation Model Assumptions</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PHOTO_MODEL_ASSUMPTIONS.map((item) => (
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
