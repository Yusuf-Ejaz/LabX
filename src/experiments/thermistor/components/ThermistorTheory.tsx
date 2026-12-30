import { AlertTriangle, BookOpen, CheckSquare, Cpu, Wrench } from 'lucide-react'
import { THERMISTOR_MODEL_ASSUMPTIONS } from '../data/content'
import type { ThermistorAnalysisSummary } from '../physics/calculations'
import type { ThermistorSolution } from '../physics/thermistorModel'
import { ThermistorGraphs } from './ThermistorGraphs'
import { WaterBathDiagram, type ThermalAction } from './WaterBathDiagram'

interface ThermistorTheoryProps {
  solution: ThermistorSolution
  analysis: ThermistorAnalysisSummary
  thermalAction: ThermalAction
  onOpenObservations: () => void
  onOpenViva: () => void
}

export function ThermistorTheory({
  solution,
  analysis,
  thermalAction,
  onOpenObservations,
  onOpenViva,
}: ThermistorTheoryProps) {
  const reg = analysis.regression

  return (
    <div className="space-y-5">
      {/* 1. Aim & 2. Apparatus */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <h2 className="text-base font-bold text-ink">1. Aim</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            To determine the physical characteristics of an <strong className="text-ink">NTC thermistor</strong> by studying the variation of its electrical resistance (<span className="font-mono">R</span>) with temperature (<span className="font-mono">T</span>), and to calculate the material constant (<span className="font-mono">β</span>) and temperature coefficient (<span className="font-mono">α</span>).
          </p>
        </section>

        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <div className="mb-2 flex items-center gap-2 text-lab-primary">
            <Wrench className="h-4 w-4" aria-hidden="true" />
            <h2 className="text-base font-bold text-ink">2. Apparatus Required</h2>
          </div>
          <ul className="space-y-1.5 text-sm text-ink-muted">
            <li>• NTC thermistor bead probe (default 10 kΩ at 25 °C)</li>
            <li>• Glass beaker / stirred water bath on controlled heater plate</li>
            <li>• Precision thermometer or digital temperature sensor (LC 0.1 °C)</li>
            <li>• Digital multimeter / ohmmeter with low-current DC bias (LC 1 Ω)</li>
            <li>• Retort stand, clamp, and insulated connecting leads</li>
          </ul>
        </section>
      </div>

      {/* 3. Theory & 4. NTC vs PTC */}
      <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
        <div className="mb-3 flex items-center gap-2 text-lab-primary">
          <BookOpen className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-base font-bold text-ink">3. Theory &amp; 4. NTC vs PTC Thermistors</h2>
        </div>

        <p className="text-sm leading-relaxed text-ink-muted">
          A <strong className="text-ink">thermistor</strong> (<em>thermal resistor</em>) is a semiconductor sensor made from sintered metal oxides whose resistance varies strongly with temperature. Unlike ordinary metals—whose resistance increases almost linearly by only ~0.4%/°C—an NTC thermistor exhibits a steep <strong className="text-ink">nonlinear exponential decrease</strong> in resistance because thermal energy liberates many more charge carriers into the conduction band.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-rule bg-panel-subtle font-mono text-[11px] font-semibold text-ink-muted">
                <th className="px-3 py-2">Property</th>
                <th className="px-3 py-2">NTC Thermistor (Used Here)</th>
                <th className="px-3 py-2">PTC Thermistor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule text-ink-muted">
              <tr>
                <td className="px-3 py-2 font-semibold text-ink">Resistance vs Temp</td>
                <td className="px-3 py-2">Decreases rapidly as T increases</td>
                <td className="px-3 py-2">Increases as T increases</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-semibold text-ink">Sign of α</td>
                <td className="px-3 py-2 font-mono font-bold text-lab-primary">Negative (e.g., −4.44%/°C)</td>
                <td className="px-3 py-2 font-mono font-bold text-amber-700">Positive</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-semibold text-ink">Typical Use</td>
                <td className="px-3 py-2">Precision thermometers, battery packs</td>
                <td className="px-3 py-2">Resettable fuses, motor overload protection</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 5. Formula */}
      <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
        <h2 className="text-base font-bold text-ink">5. Formula</h2>
        <div className="mt-3 space-y-2 rounded-lg border border-lab-primary-border bg-lab-primary-soft/60 p-4 text-center font-mono">
          <p className="text-sm font-bold text-lab-primary sm:text-base">
            Steinhart–Beta: R(T) = R₀ · exp[ β (1/T − 1/T₀) ]
          </p>
          <p className="text-sm font-bold text-ink">
            Linearized: ln(R) = ln(R₀) + β (1/T − 1/T₀) &nbsp;⇒&nbsp; slope = β (K)
          </p>
          <p className="text-xs text-ink-muted">
            Temperature coefficient: <strong className="text-ink">α = (1/R)(dR/dT) = −β / T²</strong> (T, T₀ in Kelvin)
          </p>
        </div>
      </section>

      {/* 6. Experimental Setup Diagram */}
      <section className="space-y-2">
        <h2 className="text-base font-bold text-ink">6. Experimental Setup Diagram</h2>
        <WaterBathDiagram solution={solution} thermalAction={thermalAction} compact />
      </section>

      {/* 7. Procedure & 8. Observation Table */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <div className="mb-3 flex items-center gap-2 text-lab-primary">
            <CheckSquare className="h-4 w-4" aria-hidden="true" />
            <h2 className="text-base font-bold text-ink">7. Procedure</h2>
          </div>
          <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-ink-muted">
            <li>Suspend both the NTC thermistor probe and thermometer bulb inside the water bath without touching the glass bottom.</li>
            <li>Connect the thermistor leads to the digital ohmmeter and record room-temperature resistance <span className="font-mono">R₀</span> at 25.0 °C (298.15 K).</li>
            <li>Heat the water bath gradually (up to 85.0 °C) and record <span className="font-mono">T</span> and <span className="font-mono">R</span> at regular steps (Heating phase).</li>
            <li>Turn the heater OFF, switch tag to Cooling, and record readings while cooling back toward 25.0 °C.</li>
            <li>Convert every Celsius temperature to Kelvin (<span className="font-mono">T + 273.15</span>) and compute <span className="font-mono">1/T</span> and <span className="font-mono">ln(R)</span>.</li>
            <li>Plot <span className="font-mono">R vs T</span> and <span className="font-mono">ln(R) vs 1/T</span>, then obtain <span className="font-mono">β</span> from the straight-line slope.</li>
          </ol>
        </section>

        <section className="flex flex-col justify-between rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <div>
            <h2 className="text-base font-bold text-ink">8. Observation Table Summary</h2>
            <p className="mt-2 text-sm text-ink-muted">
              Table contains <strong className="font-mono text-ink">{analysis.rows.length}</strong> reading{analysis.rows.length === 1 ? '' : 's'} ({analysis.heatingCount} heating, {analysis.coolingCount} cooling; {analysis.simulatedCount} simulated, {analysis.userCount} user-entered).
            </p>
            <p className="mt-2 text-xs text-ink-muted">
              Columns: Trial · Source · Phase · Temp (°C) · Temp (K) · Resistance (Ω) · ln(R).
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

      {/* 9. Sample Calculations */}
      <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
        <h2 className="text-base font-bold text-ink">9. Sample Calculation</h2>
        <div className="mt-3 space-y-1.5 rounded-lg border border-rule bg-panel-subtle p-3.5 font-mono text-xs text-ink">
          <p>T = {solution.temperatureC.toFixed(1)} °C + 273.15 = <strong>{solution.temperatureK.toFixed(2)} K</strong></p>
          <p>R(T) = {solution.r0Ohm} × exp[ {solution.betaKelvin} × (1/{solution.temperatureK.toFixed(2)} − 1/298.15) ] = <strong>{solution.resistanceReadingOhm} Ω</strong></p>
          <p>α(T) = −{solution.betaKelvin} / ({solution.temperatureK.toFixed(2)})² = <strong>{solution.alphaPctPerC.toFixed(2)} %/°C</strong></p>
          {reg && (
            <p>OLS slope of ln(R) vs 1/T: β = <strong>{reg.betaKelvin.toFixed(1)} ± {reg.combinedBetaUncertaintyK.toFixed(1)} K</strong></p>
          )}
        </div>
      </section>

      {/* 10. Graphs */}
      <section className="space-y-2">
        <h2 className="text-base font-bold text-ink">10. Graphs (R vs T &amp; ln(R) vs 1/T)</h2>
        <ThermistorGraphs analysis={analysis} solution={solution} compact />
      </section>

      {/* 11. Result */}
      <section className="rounded-xl border border-lab-primary-border bg-lab-primary-soft/50 p-5 shadow-xs">
        <h2 className="text-base font-bold text-lab-primary">11. Result</h2>
        {reg ? (
          <div className="mt-3 space-y-2 text-sm text-ink">
            <p>Experimentally determined NTC thermistor characteristics:</p>
            <p className="rounded-lg border border-lab-primary-border bg-panel p-3 text-center font-mono text-lg font-bold text-lab-primary tabular-nums">
              β = {reg.betaKelvin.toFixed(1)} ± {reg.combinedBetaUncertaintyK.toFixed(1)} K &nbsp;|&nbsp; R₀ = {reg.extractedR0Ohm.toFixed(0)} Ω
            </p>
            <p className="font-mono text-xs text-ink-muted">
              α(25 °C) = {reg.alphaAt25PctPerC.toFixed(2)} %/°C · R² = {reg.rSquared.toFixed(5)}
            </p>
          </div>
        ) : (
          <p className="mt-3 text-sm text-ink-muted">
            Record at least two distinct temperatures on the workbench (or run a heating/cooling sweep) to compute β and R₀.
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
            <li>• Keep water-bath temperature safely below boiling (≤ 85 °C).</li>
            <li>• Never let the thermistor bead or thermometer rest directly on the beaker bottom.</li>
            <li>• Stir continuously and heat/cool slowly so sensor and bath stay in thermal equilibrium.</li>
            <li>• Use a low-current digital ohmmeter to prevent self-heating error.</li>
          </ul>
        </section>

        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <h2 className="mb-3 text-base font-bold text-ink">13. Sources of Error</h2>
          <ul className="space-y-2 text-sm text-ink-muted">
            <li>• Thermal lag between thermometer bulb and thermistor bead during rapid heating/cooling.</li>
            <li>• Slight Joule self-heating (I²R) caused by ohmmeter test current.</li>
            <li>• Instrument least-count rounding (±0.1 °C and ±1 Ω).</li>
            <li>• Lead resistance and contact resistance at terminals (more noticeable for low-R probes).</li>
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
          {THERMISTOR_MODEL_ASSUMPTIONS.map((item) => (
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
