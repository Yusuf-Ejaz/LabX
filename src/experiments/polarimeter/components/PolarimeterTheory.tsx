import { AlertTriangle, BookOpen, CheckSquare, Cpu, Wrench } from 'lucide-react'
import { POLARIMETER_MODEL_ASSUMPTIONS } from '../data/content'
import type { PolarimeterAnalysisSummary } from '../physics/calculations'
import type { PolarimeterSolution } from '../physics/polarimeterModel'
import { PolarimeterDiagram } from './PolarimeterDiagram'
import { PolarimeterGraphs } from './PolarimeterGraphs'

interface PolarimeterTheoryProps {
  solution: PolarimeterSolution
  analysis: PolarimeterAnalysisSummary
  solutionLabel: string
  referenceS: number
  onOpenObservations: () => void
  onOpenViva: () => void
}

export function PolarimeterTheory({
  solution,
  analysis,
  solutionLabel,
  referenceS,
  onOpenObservations,
  onOpenViva,
}: PolarimeterTheoryProps) {
  const reg = analysis.regression

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <h2 className="text-base font-bold text-ink">1. Aim</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            To determine the <strong className="text-ink">specific rotation (S)</strong> of an optically active sugar solution ({solutionLabel}) using a <strong className="text-ink">Laurent half-shade polarimeter</strong> and sodium vapour lamp (589.3 nm).
          </p>
        </section>

        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <div className="mb-2 flex items-center gap-2 text-lab-primary">
            <Wrench className="h-4 w-4" aria-hidden="true" />
            <h2 className="text-base font-bold text-ink">2. Apparatus Required</h2>
          </div>
          <ul className="space-y-1.5 text-sm text-ink-muted">
            <li>• Laurent half-shade polarimeter with Vernier circular scale (LC 0.1°)</li>
            <li>• Monochromatic sodium vapour lamp (λ = 589.3 nm)</li>
            <li>• 20 cm (2.00 dm) polarimeter glass tube with central bubble trap</li>
            <li>• Distilled water &amp; sugar solutions (0.05–0.25 g/cm³)</li>
          </ul>
        </section>
      </div>

      <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
        <div className="mb-3 flex items-center gap-2 text-lab-primary">
          <BookOpen className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-base font-bold text-ink">3. Theory &amp; 4. Half-Shade Principle</h2>
        </div>
        <div className="space-y-2.5 text-sm leading-relaxed text-ink-muted">
          <p>
            When plane-polarized monochromatic light passes through a chiral (optically active) solution such as sucrose, its plane of polarization rotates by an angle <span className="font-mono">θ</span> proportional to tube length <span className="font-mono">l</span> (in dm) and concentration <span className="font-mono">c</span> (in g/cm³).
          </p>
          <p>
            A <strong className="text-ink">Laurent half-shade plate</strong> places a semicircular quartz half-wave plate over half the beam, producing two slightly inclined polarization planes separated by angle <span className="font-mono">δ</span>. Rotating the analyzer balances both halves to equal darkness at the exact extinction position—making angular measurements far more precise than a bare Nicol analyzer.
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
        <h2 className="text-base font-bold text-ink">5. Formula</h2>
        <div className="mt-3 space-y-2 rounded-lg border border-lab-primary-border bg-lab-primary-soft/60 p-4 text-center font-mono">
          <p className="text-sm font-bold text-lab-primary sm:text-base">
            S = θ / (l · c) &nbsp;[° · dm⁻¹ · (g/cm³)⁻¹]
          </p>
          <p className="text-xs text-ink-muted">
            θ = θ_soln − θ_water &nbsp;|&nbsp; l in dm (20 cm = 2.00 dm) &nbsp;|&nbsp; Slope of θ vs c = S · l
          </p>
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-ink">6. Experimental Setup Diagram</h2>
        <PolarimeterDiagram solution={solution} solutionLabel={solutionLabel} compact />
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <div className="mb-3 flex items-center gap-2 text-lab-primary">
            <CheckSquare className="h-4 w-4" aria-hidden="true" />
            <h2 className="text-base font-bold text-ink">7. Procedure</h2>
          </div>
          <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-ink-muted">
            <li>Switch on the sodium lamp and focus the eyepiece sharply on the half-shade dividing line.</li>
            <li>Fill the 20 cm tube with distilled water (no air bubbles), rotate analyzer to equal darkness, and note zero reading <span className="font-mono">θ₀</span>.</li>
            <li>Replace water with known concentrations of {solutionLabel} (0.05 to 0.25 g/cm³).</li>
            <li>For each concentration, align the halves to equal darkness and note <span className="font-mono">θ_s</span>.</li>
            <li>Compute net rotation <span className="font-mono">θ = θ_s − θ₀</span>, plot <span className="font-mono">θ vs c</span>, and calculate <span className="font-mono">S = slope / l</span>.</li>
          </ol>
        </section>

        <section className="flex flex-col justify-between rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <div>
            <h2 className="text-base font-bold text-ink">8. Observation Table Summary</h2>
            <p className="mt-2 text-sm text-ink-muted">
              Table contains <strong className="font-mono text-ink">{analysis.rows.length}</strong> reading{analysis.rows.length === 1 ? '' : 's'} ({analysis.simulatedCount} simulated, {analysis.userCount} user-entered).
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={onOpenObservations} className="rounded-lg bg-lab-primary px-3.5 py-2 text-xs font-bold text-white hover:bg-lab-primary-hover">
              Open Editable Observation Table
            </button>
            <button type="button" onClick={onOpenViva} className="rounded-lg border border-lab-primary-border bg-lab-primary-soft px-3.5 py-2 text-xs font-semibold text-lab-primary hover:bg-lab-primary hover:text-white">
              14. Open Viva Voce Questions
            </button>
          </div>
        </section>
      </div>

      <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
        <h2 className="text-base font-bold text-ink">9. Sample Calculation</h2>
        <div className="mt-3 space-y-1.5 rounded-lg border border-rule bg-panel-subtle p-3.5 font-mono text-xs text-ink">
          <p>l = {solution.tubeLengthCm.toFixed(1)} cm = <strong>{solution.tubeLengthDm.toFixed(2)} dm</strong></p>
          <p>θ = {solution.expectedMatchAngleDeg.toFixed(1)}° − {solution.waterZeroDeg.toFixed(1)}° = <strong>{solution.rotationExactDeg.toFixed(2)}°</strong></p>
          {solution.concentrationGPerCm3 > 0 && (
            <p>S = {solution.rotationExactDeg.toFixed(2)} / ({solution.tubeLengthDm.toFixed(2)} × {solution.concentrationGPerCm3.toFixed(2)}) = <strong>{solution.specificRotation.toFixed(2)}° dm⁻¹ (g/cm³)⁻¹</strong></p>
          )}
          {reg && (
            <p>OLS slope fit: S = <strong>{reg.specificRotation >= 0 ? '+' : ''}{reg.specificRotation.toFixed(2)} ± {reg.uncertainty.toFixed(2)}° dm⁻¹ (g/cm³)⁻¹</strong></p>
          )}
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-ink">10. Graphs</h2>
        <PolarimeterGraphs analysis={analysis} solution={solution} compact />
      </section>

      <section className="rounded-xl border border-lab-primary-border bg-lab-primary-soft/50 p-5 shadow-xs">
        <h2 className="text-base font-bold text-lab-primary">11. Result</h2>
        {reg ? (
          <p className="mt-2 rounded-lg border border-lab-primary-border bg-panel p-3 text-center font-mono text-lg font-bold text-lab-primary tabular-nums">
            S = {reg.specificRotation >= 0 ? '+' : ''}{reg.specificRotation.toFixed(2)} ± {reg.uncertainty.toFixed(2)} °·dm⁻¹·(g/cm³)⁻¹
          </p>
        ) : (
          <p className="mt-2 text-sm text-ink-muted">
            Record at least two concentrations (ref S = {referenceS.toFixed(1)}°) to display the fitted result.
          </p>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <div className="mb-3 flex items-center gap-2 text-amber-600">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <h2 className="text-base font-bold text-ink">12. Precautions</h2>
          </div>
          <ul className="space-y-2 text-sm text-ink-muted">
            <li>• Use strictly monochromatic sodium D-line illumination.</li>
            <li>• Keep the polarimeter tube free from air bubbles along the light axis.</li>
            <li>• Always subtract the distilled water zero reading θ₀.</li>
            <li>• Convert tube length to decimetres (dm) before substituting into S = θ/(l·c).</li>
          </ul>
        </section>

        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <h2 className="mb-3 text-base font-bold text-ink">13. Sources of Error</h2>
          <ul className="space-y-2 text-sm text-ink-muted">
            <li>• Subjectivity in visually judging exact equal-darkness match.</li>
            <li>• Vernier circular scale least-count rounding (±0.1°).</li>
            <li>• Temperature drift or slight impurity in the sugar sample.</li>
            <li>• Air bubbles or smudges on tube glass end-caps.</li>
          </ul>
        </section>
      </div>

      <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
        <div className="mb-3 flex items-center gap-2 text-lab-primary">
          <Cpu className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-base font-bold text-ink">Simulation Model Assumptions</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {POLARIMETER_MODEL_ASSUMPTIONS.map((item) => (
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
