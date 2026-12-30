import type { DiodeAnalysisSummary } from '../physics/calculations'
import type { DiodeCircuitSolution, ObservationPoint } from '../physics/diodeModel'
import type { DiodeParameters } from '../physics/diodePresets'
import { VICharacteristicsGraph } from './VICharacteristicsGraph'

interface DiodeAnalysisProps {
  diode: DiodeParameters
  solution: DiodeCircuitSolution
  observations: ObservationPoint[]
  analysis: DiodeAnalysisSummary
}

export function DiodeAnalysis({
  diode,
  solution,
  observations,
  analysis,
}: DiodeAnalysisProps) {
  const staticRNow =
    Math.abs(solution.currentExactA) > 1e-12
      ? Math.abs(solution.diodeVoltageExactV / solution.currentExactA)
      : null

  const cards = [
    {
      label: 'Knee (Cut-In) Voltage, Vₖ',
      value: analysis.kneeEstimate ? `${analysis.kneeEstimate.kneeVoltageV.toFixed(3)} V` : '—',
      sub: analysis.kneeEstimate
        ? `Nominal ${diode.symbol}: ~${diode.nominalKneeVolts.toFixed(2)} V (from tangent intercept)`
        : 'Record ≥ 2 forward points above 1.5 mA',
      formula: 'x-intercept of steepest linear segment',
    },
    {
      label: 'Static Forward Resistance, Rf',
      value: analysis.staticForwardResistanceOhm !== null ? `${analysis.staticForwardResistanceOhm.toFixed(1)} Ω` : '—',
      sub:
        analysis.staticForwardResistanceOhm !== null
          ? 'At highest recorded forward operating point'
          : 'Record ≥ 1 forward reading',
      formula: 'Rf = Vd / Id',
    },
    {
      label: 'Dynamic Forward Resistance, rd',
      value: analysis.dynamicForwardResistanceOhm !== null ? `${analysis.dynamicForwardResistanceOhm.toFixed(2)} Ω` : '—',
      sub:
        analysis.dynamicForwardResistanceOhm !== null
          ? `Model at live point: ${
              solution.dynamicResistanceExactOhm > 1000
                ? `${(solution.dynamicResistanceExactOhm / 1000).toFixed(2)} kΩ`
                : `${solution.dynamicResistanceExactOhm.toFixed(2)} Ω`
            }`
          : 'Record ≥ 2 forward readings',
      formula: 'rd = ΔVd / ΔId',
    },
    {
      label: 'Ideality Factor, η (OLS Fit)',
      value: analysis.regression ? analysis.regression.idealityFactor.toFixed(3) : '—',
      sub: analysis.regression
        ? `True model η = ${diode.idealityFactor.toFixed(2)} · R² = ${analysis.regression.rSquared.toFixed(5)} (n=${analysis.regression.pointCount})`
        : 'Record ≥ 2 forward points (0.05–30 mA)',
      formula: 'η = 1 / (slope · Vₜ) from ln(I) vs Vⱼ',
    },
    {
      label: 'Reverse Saturation Current, Iₛ',
      value: analysis.regression ? `${analysis.regression.estimatedIsA.toExponential(2)} A` : '—',
      sub: `Model Is(${solution.temperatureC.toFixed(0)}°C) = ${solution.saturationCurrentA.toExponential(2)} A`,
      formula: 'Iₛ = exp(intercept) of ln(I) vs Vⱼ',
    },
    {
      label: 'Static Reverse Resistance, Rᵣ',
      value: analysis.staticReverseResistanceMOhm !== null ? `${analysis.staticReverseResistanceMOhm.toFixed(2)} MΩ` : '—',
      sub:
        analysis.averageReverseLeakageUa !== null
          ? `Avg leakage: ${analysis.averageReverseLeakageUa.toFixed(2)} µA`
          : 'Record ≥ 1 reverse reading',
      formula: 'Rᵣ = |−Vd| / |−Ir|',
    },
  ]

  return (
    <div className="space-y-5">
      <VICharacteristicsGraph
        diode={diode}
        solution={solution}
        observations={observations}
        analysis={analysis}
        activeBias={solution.bias}
        defaultMode="forward"
      />

      {/* Calculated Parameters Grid */}
      <section aria-label="Calculated diode parameters">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-ink">Experimental Calculations ({diode.name})</h2>
          <span className="font-mono text-xs text-ink-muted">
            Vₜ = k₈T/q = {(solution.thermalVoltageV * 1000).toFixed(3)} mV at {solution.temperatureK.toFixed(2)} K
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => (
            <div key={card.label} className="rounded-xl border border-rule bg-panel p-4 shadow-xs">
              <p className="text-xs font-semibold text-ink-muted">{card.label}</p>
              <p className="mt-1.5 font-mono text-xl font-bold text-ink tabular-nums">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-ink-muted">{card.sub}</p>
              <div className="mt-2.5 rounded bg-panel-subtle px-2 py-1 font-mono text-[10px] text-lab-primary">
                {card.formula}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Live Operating Point Snapshot */}
      <section className="rounded-xl border border-rule bg-panel p-4 shadow-xs">
        <h3 className="text-sm font-bold text-ink">Instantaneous KVL &amp; Power Verification</h3>
        <div className="mt-3 grid gap-3 font-mono text-xs sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-rule bg-panel-subtle p-3">
            <span className="block text-[10px] text-ink-soft">Supply Voltage (Vₛ)</span>
            <span className="mt-0.5 block text-sm font-bold text-ink tabular-nums">
              {solution.appliedVoltageV >= 0 ? '+' : ''}
              {solution.appliedVoltageV.toFixed(4)} V
            </span>
          </div>
          <div className="rounded-lg border border-rule bg-panel-subtle p-3">
            <span className="block text-[10px] text-ink-soft">Vᵈ + Vᵣ Sum (KVL Check)</span>
            <span className="mt-0.5 block text-sm font-bold text-status-ok tabular-nums">
              {(solution.diodeVoltageExactV + solution.resistorVoltageExactV) >= 0 ? '+' : ''}
              {(solution.diodeVoltageExactV + solution.resistorVoltageExactV).toFixed(4)} V
            </span>
          </div>
          <div className="rounded-lg border border-rule bg-panel-subtle p-3">
            <span className="block text-[10px] text-ink-soft">Diode Power (Pᵈ = |Vᵈ·Iᵈ|)</span>
            <span className="mt-0.5 block text-sm font-bold text-ink tabular-nums">
              {(solution.powerExactW * 1000).toFixed(2)} mW / {diode.maxPowerMw} mW max
            </span>
          </div>
          <div className="rounded-lg border border-rule bg-panel-subtle p-3">
            <span className="block text-[10px] text-ink-soft">Live Static R = |Vᵈ/Iᵈ|</span>
            <span className="mt-0.5 block text-sm font-bold text-ink tabular-nums">
              {staticRNow === null
                ? '∞'
                : staticRNow > 1e5
                  ? `${(staticRNow / 1e6).toFixed(2)} MΩ`
                  : `${staticRNow.toFixed(1)} Ω`}
            </span>
          </div>
        </div>
      </section>
    </div>
  )
}
