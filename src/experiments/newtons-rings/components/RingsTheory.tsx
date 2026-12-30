import { AlertTriangle, BookOpen, CheckSquare, Cpu, Wrench } from 'lucide-react'
import { RINGS_MODEL_ASSUMPTIONS } from '../data/content'
import type { RingsAnalysisSummary } from '../physics/calculations'

interface RingsTheoryProps {
  wavelengthNm: number
  nominalRadiusCm: number
  analysis: RingsAnalysisSummary
}

export function RingsTheory({
  wavelengthNm,
  nominalRadiusCm,
  analysis,
}: RingsTheoryProps) {
  const reg = analysis.regression

  return (
    <div className="space-y-5">
      {/* Theory & Derivation */}
      <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
        <div className="mb-3 flex items-center gap-2 text-lab-primary">
          <BookOpen className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-base font-bold text-ink">Theory &amp; Mathematical Derivation</h2>
        </div>

        <p className="text-sm leading-relaxed text-ink-muted">
          When a plano-convex lens of large radius of curvature <strong className="font-mono text-ink">R</strong> rests
          on an optically flat glass plate, a thin radially symmetric wedge of air is trapped between the curved lower
          face of the lens and the flat plate. Monochromatic light incident normally via a 45° glass plate reflects from
          both surfaces and interferes to form concentric bright and dark rings around the point of contact.
        </p>

        <div className="my-4 space-y-2 rounded-lg border border-lab-primary-border bg-lab-primary-soft/60 p-4 text-center font-mono">
          <p className="text-xs text-ink-muted">
            Air-film thickness (paraxial r ≪ R): <strong className="text-ink">t = r² / (2R)</strong>
          </p>
          <p className="text-xs text-ink-muted">
            Reflected intensity with π shift: <strong className="text-ink">I(r) = I₀ sin²(π r² / (λR))</strong>
          </p>
          <p className="text-sm font-bold text-lab-primary sm:text-base">
            Dark ring condition: Dₙ² = 4 n λ R &nbsp;⇒&nbsp; R = slope / (4λ)
          </p>
          <p className="text-xs text-ink-muted">
            Difference method across rings n and n+p:{' '}
            <strong className="text-ink">R = (Dₙ₊ₚ² − Dₙ²) / (4 p λ)</strong>
          </p>
        </div>

        <div className="rounded-lg border border-rule bg-panel-subtle p-3.5 text-xs text-ink-muted">
          <strong className="text-ink">Active Apparatus Summary:</strong> Source wavelength{' '}
          <span className="font-mono font-semibold text-ink">{wavelengthNm.toFixed(1)} nm</span> · Nominal lens{' '}
          <span className="font-mono font-semibold text-ink">R = {nominalRadiusCm.toFixed(1)} cm</span> · Travelling microscope least count{' '}
          <span className="font-mono font-semibold text-ink">0.01 mm (0.001 cm)</span>
        </div>
      </section>

      {/* Apparatus & Procedure */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <div className="mb-3 flex items-center gap-2 text-lab-primary">
            <Wrench className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-base font-bold text-ink">Apparatus Required</h2>
          </div>
          <ul className="space-y-2 text-sm text-ink-muted">
            <li>• Monochromatic light source (Sodium vapour lamp, λ = 589.3 nm, or Mercury spectral lamp)</li>
            <li>• Plano-convex lens of large radius of curvature (40–200 cm)</li>
            <li>• Optically flat plane glass plate</li>
            <li>• 45° inclined semi-silvered glass plate (beam splitter)</li>
            <li>• Collimating / condensing lens</li>
            <li>• Travelling microscope with 50-division vernier (LC = 0.01 mm)</li>
          </ul>
        </section>

        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <div className="mb-3 flex items-center gap-2 text-amber-600">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-base font-bold text-ink">Precautions</h2>
          </div>
          <ul className="space-y-2 text-sm text-ink-muted">
            <li>• Clean the plano-convex lens and flat glass plate carefully so dust does not lift the point of contact.</li>
            <li>• Avoid backlash error in a real microscope by always approaching ring tangents in the same travel direction.</li>
            <li>• Ensure the beam splitter plate is inclined accurately at 45° for uniform normal illumination.</li>
            <li>• Measure both left (xL) and right (xR) edges of each dark ring symmetrically along a single diameter.</li>
            <li>• Record at least 5–8 well-spaced dark rings so least-squares regression reduces rounding error.</li>
          </ul>
        </section>
      </div>

      {/* Procedure & Result */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <div className="mb-3 flex items-center gap-2 text-lab-primary">
            <CheckSquare className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-base font-bold text-ink">Step-by-Step Procedure</h2>
          </div>
          <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-ink-muted">
            <li>Select the monochromatic source (default Sodium D-line, 589.3 nm) and confirm the concentric dark central spot in the eyepiece.</li>
            <li>Choose a dark ring order <span className="font-mono">n</span> (start from n = 2 or higher for sharper crosswire alignment).</li>
            <li>Translate the crosswire to the <strong className="text-ink">left edge</strong> of dark ring n and click <strong className="text-ink">Capture Left (xL)</strong>.</li>
            <li>Translate the crosswire to the <strong className="text-ink">right edge</strong> of the same dark ring and click <strong className="text-ink">Capture Right (xR)</strong>.</li>
            <li>Click <strong className="text-ink">Record Ring</strong> to compute Dₙ = |xR − xL| and store it in the observation table.</li>
            <li>Repeat for at least 5–8 distinct dark rings (e.g., n = 2, 4, 6, 8, 10, 12, 14, 16).</li>
            <li>Open <strong className="text-ink">Graph &amp; Analysis</strong> to read the slope of Dₙ² vs n, compute R = slope / (4λ), and export your CSV record.</li>
          </ol>
        </section>

        <section className="rounded-xl border border-lab-primary-border bg-lab-primary-soft/50 p-5 shadow-xs">
          <h2 className="text-base font-bold text-lab-primary">Experimental Result</h2>
          {reg ? (
            <div className="mt-3 space-y-2 text-sm text-ink">
              <p>
                From the live least-squares fit of <span className="font-mono font-semibold">Dₙ²</span> vs{' '}
                <span className="font-mono font-semibold">n</span> across{' '}
                <strong className="font-mono">{reg.pointCount}</strong> recorded dark rings at{' '}
                <span className="font-mono font-semibold">λ = {wavelengthNm.toFixed(1)} nm</span>:
              </p>
              <p className="rounded-lg border border-lab-primary-border bg-panel p-3 text-center font-mono text-lg font-bold text-lab-primary tabular-nums">
                R = {reg.radiusCm.toFixed(2)} ± {reg.combinedUncertaintyCm.toFixed(2)} cm
              </p>
              <p className="text-xs text-ink-muted">
                Equivalent to <span className="font-mono">{reg.radiusM.toFixed(4)} ± {(reg.combinedUncertaintyCm / 100).toFixed(4)} m</span>{' '}
                · Correlation <span className="font-mono">R² = {reg.rSquared.toFixed(5)}</span>
                {reg.percentErrorVsNominal !== null && (
                  <>
                    {' '}· Deviation from nominal ({nominalRadiusCm} cm):{' '}
                    <span className="font-mono">
                      {reg.percentErrorVsNominal >= 0 ? '+' : ''}
                      {reg.percentErrorVsNominal.toFixed(2)}%
                    </span>
                  </>
                )}
              </p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-ink-muted">
              Record at least two distinct dark ring diameters on the Lab Workbench (or click{' '}
              <strong>Measure Standard Rings</strong>) to generate your calculated lens radius of curvature result here.
            </p>
          )}
        </section>
      </div>

      {/* Model Assumptions */}
      <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
        <div className="mb-3 flex items-center gap-2 text-lab-primary">
          <Cpu className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-base font-bold text-ink">Physical Model Assumptions &amp; Uncertainty Notes</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {RINGS_MODEL_ASSUMPTIONS.map((item) => (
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
