import { AlertTriangle, BookOpen, CheckSquare, Cpu } from 'lucide-react'
import { PN_MODEL_ASSUMPTIONS } from '../data/content'
import { DIODE_PRESETS } from '../physics/diodePresets'

export function DiodeTheory() {
  return (
    <div className="space-y-5">
      {/* Aim & Principle */}
      <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
        <div className="mb-3 flex items-center gap-2 text-lab-primary">
          <BookOpen className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-base font-bold text-ink">Theory &amp; Governing Equation</h2>
        </div>

        <p className="text-sm leading-relaxed text-ink-muted">
          A PN junction diode is formed by joining a P-type semiconductor (majority holes) and an
          N-type semiconductor (majority electrons). Carrier diffusion across the metallurgical
          junction leaves behind immobile ionized donor and acceptor atoms, creating a{' '}
          <strong className="text-ink">depletion region</strong> with a built-in potential barrier.
        </p>

        <div className="my-4 rounded-lg border border-lab-primary-border bg-lab-primary-soft/60 p-4 text-center">
          <p className="font-mono text-sm font-bold text-lab-primary sm:text-base">
            I(Vⱼ) = Iₛ(T) · [ exp( Vⱼ / (η · Vₜ) ) − 1 ] + Vⱼ / Rₗₑₐₖ
          </p>
          <p className="mt-2 text-xs text-ink-muted">
            where <span className="font-mono font-semibold text-ink">Vₜ = k₈T / q ≈ 25.69 mV</span> at 25 °C (298.15 K), and{' '}
            <span className="font-mono font-semibold text-ink">Vᵈ = Vⱼ + I · r_b</span> accounts for bulk ohmic resistance.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {Object.values(DIODE_PRESETS).map((preset) => (
            <div key={preset.id} className="rounded-lg border border-rule bg-panel-subtle p-3.5">
              <h3 className="text-xs font-bold text-ink">
                {preset.name} ({preset.partExample})
              </h3>
              <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 font-mono text-[11px]">
                <dt className="text-ink-soft">Saturation Iₛ₀:</dt>
                <dd className="text-right font-semibold text-ink">{preset.is0Amps.toExponential(1)} A</dd>
                <dt className="text-ink-soft">Ideality factor η:</dt>
                <dd className="text-right font-semibold text-ink">{preset.idealityFactor}</dd>
                <dt className="text-ink-soft">Bandgap E₉:</dt>
                <dd className="text-right font-semibold text-ink">{preset.bandgapEv} eV</dd>
                <dt className="text-ink-soft">Bulk r_b / Rₗₑₐₖ:</dt>
                <dd className="text-right font-semibold text-ink">
                  {preset.bulkResistanceOhm} Ω / {(preset.leakageResistanceOhm / 1e6).toFixed(1)} MΩ
                </dd>
              </dl>
            </div>
          ))}
        </div>
      </section>

      {/* Procedure & Precautions */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <div className="mb-3 flex items-center gap-2 text-lab-primary">
            <CheckSquare className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-base font-bold text-ink">Step-by-Step Procedure</h2>
          </div>
          <ol className="list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-ink-muted">
            <li>Select the diode (<strong className="text-ink">Silicon</strong> first, then repeat with <strong className="text-ink">Germanium</strong>) and choose a protective series resistor (default <span className="font-mono">330 Ω</span>).</li>
            <li>Set bias configuration to <strong className="text-ink">Forward Bias</strong> (positive lead to anode, milliammeter in series, voltmeter across diode).</li>
            <li>Starting from <span className="font-mono">0.00 V</span>, increase the DC supply gradually. Record several points below the knee and closely spaced readings around the knee turn-on region.</li>
            <li>Switch to <strong className="text-ink">Reverse Bias</strong>. Confirm the meter switches to the microammeter (µA) range and polarity reverses across the diode.</li>
            <li>Vary the reverse supply magnitude from <span className="font-mono">0 V</span> to <span className="font-mono">25 V</span> in <span className="font-mono">2–5 V</span> steps and record the small leakage current.</li>
            <li>Navigate to <strong className="text-ink">Graph &amp; Analysis</strong> to read knee voltage Vₖ, static resistance R_f, dynamic resistance r_d, reverse resistance R_r, and semi-log ideality factor η.</li>
            <li>Export your observation table as a <span className="font-mono">.csv</span> file from the Observation Table tab for your lab record.</li>
          </ol>
        </section>

        <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
          <div className="mb-3 flex items-center gap-2 text-amber-600">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-base font-bold text-ink">Laboratory Precautions</h2>
          </div>
          <ul className="space-y-2.5 text-sm leading-relaxed text-ink-muted">
            <li>• Always keep a current-limiting resistor in series; never apply an unresisted DC supply directly across a forward-biased diode.</li>
            <li>• Ensure the DC power supply starts at zero volts before switching bias polarity or changing components.</li>
            <li>• Check meter ranges: use the <strong className="text-ink">mA</strong> range in forward bias and the <strong className="text-ink">µA</strong> range in reverse bias.</li>
            <li>• Keep the junction temperature steady while comparing Silicon and Germanium diodes in standard lab mode.</li>
            <li>• Watch the diode power dissipation indicator when using low resistors (<span className="font-mono">100 Ω</span>) at high supply voltages.</li>
          </ul>
        </section>
      </div>

      {/* Explicit Model Assumptions */}
      <section className="rounded-xl border border-rule bg-panel p-5 shadow-xs">
        <div className="mb-3 flex items-center gap-2 text-lab-primary">
          <Cpu className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-base font-bold text-ink">Simulation Model Assumptions &amp; Accuracy Notes</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PN_MODEL_ASSUMPTIONS.map((a) => (
            <div key={a.id} className="rounded-lg border border-rule bg-panel-subtle p-3.5">
              <h3 className="text-xs font-bold text-ink">{a.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">{a.statement}</p>
              <p className="mt-1.5 text-[11px] font-semibold text-lab-primary">{a.impact}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
