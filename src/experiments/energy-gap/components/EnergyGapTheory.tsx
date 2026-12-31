import { AlertTriangle, BookOpen, CheckSquare, Cpu, Wrench } from 'lucide-react'
import { ENERGY_GAP_MODEL_ASSUMPTIONS } from '../data/content'
import type { EnergyGapAnalysisSummary } from '../physics/calculations'
import type { EnergyGapSolution, ThermalAction } from '../physics/energyGapModel'
import { EnergyBandDiagram } from './EnergyBandDiagram'
import { EnergyGapApparatus } from './EnergyGapApparatus'
import { EnergyGapGraphs } from './EnergyGapGraphs'

interface EnergyGapTheoryProps {
  solution: EnergyGapSolution
  analysis: EnergyGapAnalysisSummary
  materialLabel: string
  referenceEgEv: number
  thermalAction: ThermalAction
  onOpenObservations: () => void
  onOpenViva: () => void
}

export function EnergyGapTheory({
  solution,
  analysis,
  materialLabel,
  referenceEgEv,
  thermalAction,
  onOpenObservations,
  onOpenViva,
}: EnergyGapTheoryProps) {
  const reg = analysis.regression

  return (
    <div className="space-y-5">
      {/* 1. Aim & 2. Apparatus */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <h2 className="text-base font-bold text-ink">1. Aim</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            To determine the forbidden <strong className="text-ink">energy gap (Eg)</strong> of an intrinsic semiconductor sample ({materialLabel}) by studying the variation of its electrical resistance (<span className="font-mono">R</span>) with absolute temperature (<span className="font-mono">T</span>).
          </p>
        </section>

        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <div className="mb-2 flex items-center gap-2 text-lab-primary">
            <Wrench className="h-4 w-4" aria-hidden="true" />
            <h2 className="text-base font-bold text-ink">2. Apparatus Required</h2>
          </div>
          <ul className="space-y-1.5 text-sm text-ink-muted">
            <li>• Intrinsic semiconductor sample probe (Germanium / Silicon)</li>
            <li>• Thermostat-controlled silicone-oil heating chamber (30–120 °C)</li>
            <li>• Thermometer / digital temperature sensor (LC 0.1 °C)</li>
            <li>• Regulated low-voltage DC power supply</li>
            <li>• Digital voltmeter (LC 0.01 V) &amp; milliammeter (LC 0.001 mA)</li>
            <li>• Retort stand, insulated clamp, and connecting wires</li>
          </ul>
        </section>
      </div>

      {/* 3. Theory */}
      <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
        <div className="mb-3 flex items-center gap-2 text-lab-primary">
          <BookOpen className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-base font-bold text-ink">3. Theory</h2>
        </div>
        <div className="space-y-2.5 text-sm leading-relaxed text-ink-muted">
          <p>
            In crystalline solids, closely packed atoms split discrete atomic energy levels into continuous <strong className="text-ink">energy bands</strong>. The lower filled band containing bonding electrons is the <strong className="text-ink">valence band (VB)</strong>, and the upper empty/partially filled band where electrons conduct electricity freely is the <strong className="text-ink">conduction band (CB)</strong>.
          </p>
          <p>
            Separating them is the <strong className="text-ink">forbidden energy gap (Eg)</strong>—a region with zero allowed electron states. In an <strong className="text-ink">intrinsic (pure) semiconductor</strong>, increasing temperature supplies thermal energy that excites electrons from the valence band across <span className="font-mono">Eg</span> into the conduction band, simultaneously leaving behind positively charged holes.
          </p>
          <p>
            Because both electron and hole populations grow exponentially with temperature, electrical conductivity rises rapidly (<span className="font-mono">σ ∝ exp[−Eg/(2kBT)]</span>) and resistance drops exponentially.
          </p>
        </div>
      </section>

      {/* 4. Energy-Band Diagram */}
      <section className="space-y-2">
        <h2 className="text-base font-bold text-ink">4. Energy-Band Diagram</h2>
        <EnergyBandDiagram solution={solution} materialLabel={materialLabel} />
      </section>

      {/* 5. Formula */}
      <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
        <h2 className="text-base font-bold text-ink">5. Formula</h2>
        <div className="mt-3 space-y-2 rounded-lg border border-lab-primary-border bg-lab-primary-soft/60 p-4 text-center font-mono">
          <p className="text-sm font-bold text-lab-primary sm:text-base">
            σ ∝ exp[ −Eg / (2 kB T) ] &nbsp;⇒&nbsp; R(T) = R₀ exp[ Eg / (2 kB T) ]
          </p>
          <p className="text-sm font-bold text-ink">
            ln(R) = ln(R₀) + (Eg / 2 kB) · (1 / T) &nbsp;⇒&nbsp; Eg = 2 kB × slope
          </p>
          <p className="text-xs text-ink-muted">
            kB = 1.380649 × 10⁻²³ J/K &nbsp;|&nbsp; 1 eV = 1.602176634 × 10⁻¹⁹ J &nbsp;|&nbsp; T in Kelvin
          </p>
        </div>
      </section>

      {/* 6. Experimental Setup Diagram */}
      <section className="space-y-2">
        <h2 className="text-base font-bold text-ink">6. Experimental Setup Diagram</h2>
        <EnergyGapApparatus
          solution={solution}
          materialLabel={materialLabel}
          thermalAction={thermalAction}
          compact
        />
      </section>

      {/* 7. Procedure & 8. Observation Table */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <div className="mb-3 flex items-center gap-2 text-lab-primary">
            <CheckSquare className="h-4 w-4" aria-hidden="true" />
            <h2 className="text-base font-bold text-ink">7. Procedure</h2>
          </div>
          <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-ink-muted">
            <li>Suspend the {materialLabel} sample probe and thermometer inside the silicone-oil chamber without touching the coils.</li>
            <li>Connect the regulated DC supply in series with the milliammeter and place the voltmeter across the sample terminals.</li>
            <li>Record the baseline temperature <span className="font-mono">T</span>, voltage <span className="font-mono">V</span>, current <span className="font-mono">I</span>, and resistance <span className="font-mono">R = V / I</span> at 30 °C.</li>
            <li>Heat the bath gradually up to 120 °C, noting <span className="font-mono">R</span> at every 10 °C step.</li>
            <li>Convert temperatures to Kelvin (<span className="font-mono">T + 273.15</span>) and tabulate <span className="font-mono">1/T</span> and natural log <span className="font-mono">ln(R)</span>.</li>
            <li>Plot <span className="font-mono">ln(R)</span> vs <span className="font-mono">1/T</span>, measure the slope, and compute <span className="font-mono">Eg = 2 kB × slope</span> in J and eV.</li>
          </ol>
        </section>

        <section className="flex flex-col justify-between rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <div>
            <h2 className="text-base font-bold text-ink">8. Observation Table Summary</h2>
            <p className="mt-2 text-sm text-ink-muted">
              Table contains <strong className="font-mono text-ink">{analysis.rows.length}</strong> reading{analysis.rows.length === 1 ? '' : 's'} ({analysis.simulatedCount} simulated, {analysis.userCount} user-entered).
            </p>
            <p className="mt-2 text-xs text-ink-muted">
              Columns: Trial · Source · Temp (°C) · Temp (K) · Resistance (Ω) · 1/T (K⁻¹) · ln(R).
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
              14. Open Viva Voce Questions
            </button>
          </div>
        </section>
      </div>

      {/* 9. Sample Calculations */}
      <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
        <h2 className="text-base font-bold text-ink">9. Sample Calculations</h2>
        <div className="mt-3 space-y-1.5 rounded-lg border border-rule bg-panel-subtle p-3.5 font-mono text-xs text-ink">
          <p>
            T = {solution.temperatureC.toFixed(1)} °C + 273.15 = <strong>{solution.temperatureK.toFixed(2)} K</strong>
          </p>
          <p>
            R = V / I = {solution.voltmeterReadingV.toFixed(2)} V / {solution.ammeterReadingMA.toFixed(3)} mA ={' '}
            <strong>{solution.resistanceMeasuredOhm.toFixed(1)} Ω</strong>
          </p>
          <p>
            1/T = <strong>{solution.invTempK.toExponential(4)} K⁻¹</strong> &nbsp;|&nbsp; ln(R) ={' '}
            <strong>{solution.lnResistance.toFixed(4)}</strong>
          </p>
          {reg && (
            <>
              <p>
                Eg (J) = 2 × 1.380649×10⁻²³ × {reg.slopeKelvin.toFixed(1)} ={' '}
                <strong>{reg.energyGapJ.toExponential(3)} J</strong>
              </p>
              <p>
                Eg (eV) = {reg.energyGapJ.toExponential(3)} / 1.602176634×10⁻¹⁹ ={' '}
                <strong>{reg.energyGapEv.toFixed(3)} ± {reg.energyGapUncertaintyEv.toFixed(3)} eV</strong>
              </p>
            </>
          )}
        </div>
      </section>

      {/* 10. Graphs */}
      <section className="space-y-2">
        <h2 className="text-base font-bold text-ink">10. Graphs (R vs T &amp; ln(R) vs 1/T)</h2>
        <EnergyGapGraphs analysis={analysis} solution={solution} compact />
      </section>

      {/* 11. Result */}
      <section className="rounded-xl border border-lab-primary-border bg-lab-primary-soft/50 p-5 shadow-xs">
        <h2 className="text-base font-bold text-lab-primary">11. Result</h2>
        {reg ? (
          <div className="mt-3 space-y-2 text-sm text-ink">
            <p>
              Experimentally determined forbidden energy gap for <strong>{materialLabel}</strong>:
            </p>
            <p className="rounded-lg border border-lab-primary-border bg-panel p-3 text-center font-mono text-lg font-bold text-lab-primary tabular-nums">
              Eg = {reg.energyGapEv.toFixed(3)} ± {reg.energyGapUncertaintyEv.toFixed(3)} eV &nbsp;|&nbsp; {reg.energyGapJ.toExponential(3)} J
            </p>
            <p className="font-mono text-xs text-ink-muted">
              Model reference: {referenceEgEv.toFixed(2)} eV · R² = {reg.rSquared.toFixed(5)}
              {reg.percentErrorPct !== null
                ? ` · Difference: ${reg.percentErrorPct >= 0 ? '+' : ''}${reg.percentErrorPct.toFixed(2)}%`
                : ''}
            </p>
          </div>
        ) : (
          <p className="mt-3 text-sm text-ink-muted">
            Record at least two distinct temperatures on the workbench (or run the 30→120 °C sweep) to calculate Eg.
          </p>
        )}
      </section>

      {/* 12. Precautions & 13. Sources of Error */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <div className="mb-3 flex items-center gap-2 text-amber-600">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <h2 className="text-base font-bold text-ink">12. Precautions</h2>
          </div>
          <ul className="space-y-2 text-sm text-ink-muted">
            <li>• Keep the silicone-oil temperature within safe lab limits (≤ 120 °C).</li>
            <li>• Use natural logarithm <span className="font-mono">ln(R)</span> — never mix with <span className="font-mono">log₁₀(R)</span>.</li>
            <li>• Keep bias voltage low (≤ 5 V) to avoid Joule self-heating of the crystal.</li>
            <li>• Allow oil bath and thermometer to equilibrate before noting each reading.</li>
          </ul>
        </section>

        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <h2 className="mb-3 text-base font-bold text-ink">13. Sources of Error</h2>
          <ul className="space-y-2 text-sm text-ink-muted">
            <li>• Neglecting temperature variation of carrier mobility μ(T) and density of states.</li>
            <li>• Trace dopant impurities altering low-temperature extrinsic conduction.</li>
            <li>• Thermal lag between thermometer bulb and semiconductor sample.</li>
            <li>• Instrument least-count rounding (±0.1 °C, ±0.01 V, ±0.001 mA).</li>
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
          {ENERGY_GAP_MODEL_ASSUMPTIONS.map((item) => (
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
