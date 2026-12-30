import { AlertTriangle, BookOpen, CheckSquare, Cpu, Wrench } from 'lucide-react'
import { GRATING_MODEL_ASSUMPTIONS } from '../data/content'
import type { GratingAnalysisSummary } from '../physics/calculations'
import type { GratingOpticsSolution } from '../physics/gratingModel'
import { GratingBenchDiagram } from './GratingBenchDiagram'

interface GratingTheoryProps {
  solution: GratingOpticsSolution
  analysis: GratingAnalysisSummary
  selectedOrder: number
  onOpenObservations: () => void
  onOpenViva: () => void
}

export function GratingTheory({
  solution,
  analysis,
  selectedOrder,
  onOpenObservations,
  onOpenViva,
}: GratingTheoryProps) {
  const sampleRow =
    analysis.validRows[0] ?? null
  const fallbackOrder = solution.orders.find((o) => o.order === 1 && o.isPossible)

  const sampleN = sampleRow ? sampleRow.order : (fallbackOrder?.order ?? 1)
  const sampleLpi = sampleRow ? sampleRow.linesPerInch : solution.linesPerInch
  const sampleG = sampleRow ? sampleRow.gratingElementCm : solution.gratingElementCm
  const sampleD = sampleRow ? sampleRow.screenDistanceCm : solution.screenDistanceCm
  const sampleX = sampleRow ? sampleRow.meanDisplacementCm : (fallbackOrder?.meanDisplacementCm ?? 20.1)
  const sampleSin = sampleRow ? sampleRow.sinTheta : (fallbackOrder?.sinThetaFromReading ?? 0.373)
  const sampleWlCm = sampleRow?.wavelengthCm ?? (fallbackOrder?.wavelengthFromReadingCm ?? solution.wavelengthCm)
  const sampleWlM = sampleWlCm * 1e-2
  const sampleWlNm = sampleWlCm * 1e7

  return (
    <div className="space-y-5">
      {/* 1. Aim & 2. Apparatus */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <h2 className="text-base font-bold text-ink">1. Aim</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            To determine the wavelength (<strong className="font-mono text-ink">λ</strong>) of a given monochromatic laser source using a plane transmission diffraction grating and express the result in centimetres, metres, and nanometres.
          </p>
        </section>

        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <div className="mb-2 flex items-center gap-2 text-lab-primary">
            <Wrench className="h-4 w-4" aria-hidden="true" />
            <h2 className="text-base font-bold text-ink">2. Apparatus Required</h2>
          </div>
          <ul className="space-y-1.5 text-sm text-ink-muted">
            <li>• Monochromatic laser source (He-Ne or diode laser)</li>
            <li>• Plane transmission diffraction grating with known N (lines/inch)</li>
            <li>• Optical bench with grating holder &amp; coaxial mounts</li>
            <li>• White observation screen with horizontal centimetre scale</li>
            <li>• Steel metre rule (least count = 0.1 cm / 1 mm)</li>
          </ul>
        </section>
      </div>

      {/* 3. Theory & 4. Formula */}
      <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
        <div className="mb-3 flex items-center gap-2 text-lab-primary">
          <BookOpen className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-base font-bold text-ink">3. Theory &amp; 4. Formula</h2>
        </div>

        <div className="space-y-2.5 text-sm leading-relaxed text-ink-muted">
          <p>
            A <strong className="text-ink">diffraction grating</strong> consists of thousands of equally spaced parallel slits. When a coherent laser beam falls perpendicularly on the grating, each slit acts as a tiny secondary wave source.
          </p>
          <p>
            In the straight-ahead direction (<span className="font-mono font-semibold text-ink">θ = 0°</span>), waves from all slits travel equal distances and reinforce each other, forming the brightest <strong className="text-ink">central maximum (n = 0)</strong>. On either side of the center, bright <strong className="text-ink">diffraction maxima</strong> appear wherever the path difference between adjacent slits equals an exact integer multiple of the wavelength (<span className="font-mono font-semibold text-ink">nλ</span>). Because <span className="font-mono">sinθ = nλ/g</span> increases linearly with order <span className="font-mono">n</span>, higher-order spots appear symmetrically farther away from the center.
          </p>
        </div>

        <div className="my-4 space-y-2 rounded-lg border border-lab-primary-border bg-lab-primary-soft/60 p-4 text-center font-mono">
          <p className="text-sm font-bold text-lab-primary sm:text-base">
            nλ = g sinθ &nbsp;·&nbsp; g = 2.54 / N cm
          </p>
          <p className="text-xs text-ink-muted">
            Screen geometry: <strong className="text-ink">sinθ = x / √(x² + D²)</strong> &nbsp;(both x and D in cm)
          </p>
          <p className="text-sm font-bold text-ink">
            λ = (2.54 × sinθ) / (nN) cm &nbsp;⇒&nbsp; λ(m) = λ(cm) × 10⁻² &nbsp;·&nbsp; λ(nm) = λ(cm) × 10⁷
          </p>
        </div>

        <dl className="grid gap-2 text-xs text-ink-muted sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded border border-rule bg-panel-subtle p-2.5"><strong className="font-mono text-ink">n</strong> = diffraction order (1, 2, 3…)</div>
          <div className="rounded border border-rule bg-panel-subtle p-2.5"><strong className="font-mono text-ink">λ</strong> = laser wavelength</div>
          <div className="rounded border border-rule bg-panel-subtle p-2.5"><strong className="font-mono text-ink">g</strong> = grating element (cm)</div>
          <div className="rounded border border-rule bg-panel-subtle p-2.5"><strong className="font-mono text-ink">θ</strong> = diffraction angle (°)</div>
        </dl>
      </section>

      {/* 5. Experimental Setup Diagram */}
      <section className="space-y-2">
        <h2 className="text-base font-bold text-ink">5. Experimental Setup Diagram</h2>
        <GratingBenchDiagram
          solution={solution}
          selectedOrder={selectedOrder}
          onSelectOrder={() => {}}
          onToggleLaser={() => {}}
          compact
        />
      </section>

      {/* 6. Procedure & 7. Observation Table link */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <div className="mb-3 flex items-center gap-2 text-lab-primary">
            <CheckSquare className="h-4 w-4" aria-hidden="true" />
            <h2 className="text-base font-bold text-ink">6. Procedure</h2>
          </div>
          <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-ink-muted">
            <li>Mount the laser, vertical diffraction grating (known N lines/inch), and white observation screen coaxially on the optical bench.</li>
            <li>Turn the laser ON and verify the bright central spot (n = 0) aligns with the screen scale zero (x = 0.0 cm).</li>
            <li>Measure the perpendicular grating-to-screen distance <span className="font-mono">D</span> in cm using the optical bench scale.</li>
            <li>For each observable order <span className="font-mono">n = 1, 2…</span>, measure symmetrical left (<span className="font-mono">xL</span>) and right (<span className="font-mono">xR</span>) displacements in cm.</li>
            <li>Compute mean displacement <span className="font-mono">x = (|xL| + |xR|) / 2</span> and <span className="font-mono">sinθ = x / √(x² + D²)</span>.</li>
            <li>Calculate <span className="font-mono">λ = (2.54 × sinθ) / (nN)</span> cm and average across valid higher-order readings (excluding n = 0).</li>
          </ol>
        </section>

        <section className="flex flex-col justify-between rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <div>
            <h2 className="text-base font-bold text-ink">7. Observation Table Summary</h2>
            <p className="mt-2 text-sm text-ink-muted">
              Current lab record holds <strong className="font-mono text-ink">{analysis.rows.length}</strong> row{analysis.rows.length === 1 ? '' : 's'} ({analysis.simulatedCount} simulated, {analysis.userCount} user-entered, {analysis.validRows.length} valid for λ averaging).
            </p>
            <p className="mt-2 text-xs text-ink-muted">
              Columns: Trial · Order (n) · D (cm) · xL (cm) · xR (cm) · Mean x (cm) · sinθ · Wavelength (nm). Zero-order (n = 0) and invalid rows are safely excluded from mean λ.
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
              12. Open Viva Voce Questions
            </button>
          </div>
        </section>
      </div>

      {/* 8. Sample Calculations & 9. Result */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <h2 className="text-base font-bold text-ink">8. Sample Calculation</h2>
          <p className="mt-1 text-xs text-ink-muted">
            {sampleRow
              ? `Using recorded Trial with n = ${sampleN} (${sampleRow.source === 'user' ? 'User Entered' : 'Simulated'}):`
              : `Example for active setup (n = ${sampleN}, ${solution.linesPerInch.toLocaleString()} LPI):`}
          </p>
          <div className="mt-3 space-y-1.5 rounded-lg border border-rule bg-panel-subtle p-3.5 font-mono text-xs text-ink">
            <p>g = 2.54 / {sampleLpi} = <strong>{sampleG.toExponential(4)} cm</strong></p>
            <p>sinθ = {sampleX.toFixed(2)} / √({sampleX.toFixed(2)}² + {sampleD.toFixed(1)}²) = <strong>{sampleSin.toFixed(5)}</strong></p>
            <p>λ = ({sampleG.toExponential(4)} × {sampleSin.toFixed(5)}) / {sampleN}</p>
            <p>λ = <strong>{sampleWlCm.toExponential(4)} cm</strong></p>
            <p>λ = <strong>{sampleWlM.toExponential(4)} m</strong> = <strong>{sampleWlNm.toFixed(1)} nm</strong></p>
          </div>
        </section>

        <section className="rounded-xl border border-lab-primary-border bg-lab-primary-soft/50 p-5 shadow-xs">
          <h2 className="text-base font-bold text-lab-primary">9. Result</h2>
          {analysis.meanWavelengthNm !== null ? (
            <div className="mt-3 space-y-2 text-sm text-ink">
              <p>Mean experimental wavelength of the given laser:</p>
              <p className="rounded-lg border border-lab-primary-border bg-panel p-3 text-center font-mono text-lg font-bold text-lab-primary tabular-nums">
                λ = {analysis.meanWavelengthNm.toFixed(1)} nm
              </p>
              <p className="font-mono text-xs text-ink-muted">
                = {analysis.meanWavelengthCm?.toExponential(4)} cm = {analysis.meanWavelengthM?.toExponential(4)} m
              </p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-ink-muted">
              Record at least one valid higher-order observation (n ≥ 1) to display the final calculated result here.
            </p>
          )}
        </section>
      </div>

      {/* 10. Precautions & 11. Sources of Error */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <div className="mb-3 flex items-center gap-2 text-amber-600">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <h2 className="text-base font-bold text-ink">10. Precautions</h2>
          </div>
          <ul className="space-y-2 text-sm text-ink-muted">
            <li>• Never look directly into the laser beam or stare at intense specular reflections.</li>
            <li>• Mount the diffraction grating strictly vertical and perpendicular to the incident beam.</li>
            <li>• Avoid touching the ruled surface of the grating; hold it only by the outer frame.</li>
            <li>• Measure both left (xL) and right (xR) maxima from the center of the bright spot.</li>
            <li>• Keep units consistent (all lengths in cm) before substituting into the grating equation.</li>
          </ul>
        </section>

        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <h2 className="mb-3 text-base font-bold text-ink">11. Sources of Error</h2>
          <ul className="space-y-2 text-sm text-ink-muted">
            <li>• Non-perpendicular alignment of the grating or tilt of the white observation screen.</li>
            <li>• Parallax and ±0.1 cm least-count rounding when reading spot centers on the metre rule.</li>
            <li>• Finite laser spot width making visual center judgment slightly uncertain at high orders.</li>
            <li>• Slight discrepancy between printed nominal lines/inch (N) and actual ruled spacing on replica gratings.</li>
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
          {GRATING_MODEL_ASSUMPTIONS.map((item) => (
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
