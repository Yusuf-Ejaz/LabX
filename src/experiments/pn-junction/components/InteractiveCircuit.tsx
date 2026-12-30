import { useState } from 'react'
import { formatReading } from '../../../core/utils/format'
import type { DiodeCircuitSolution } from '../physics/diodeModel'
import {
  METER_SPECS,
  STANDARD_SERIES_RESISTORS,
  type BiasMode,
  type DiodeParameters,
} from '../physics/diodePresets'

type ComponentKey = 'supply' | 'resistor' | 'ammeter' | 'diode' | 'voltmeter'

interface InteractiveCircuitProps {
  solution: DiodeCircuitSolution
  diode: DiodeParameters
  bias: BiasMode
  onToggleBias: () => void
  onSelectComponent?: (key: ComponentKey) => void
}

const BAND_COLORS: Record<string, string> = {
  Black: '#1c1917',
  Brown: '#78350f',
  Red: '#b91c1c',
  Orange: '#ea580c',
  Yellow: '#eab308',
  Violet: '#6d28d9',
  Gold: '#ca8a04',
}

export function InteractiveCircuit({
  solution,
  diode,
  bias,
  onToggleBias,
  onSelectComponent,
}: InteractiveCircuitProps) {
  const [selected, setSelected] = useState<ComponentKey>('diode')

  const isForward = bias === 'forward'
  const spec = METER_SPECS[bias]
  const currentMagA = Math.abs(solution.currentExactA)
  const resistorMeta =
    STANDARD_SERIES_RESISTORS.find((r) => r.valueOhm === solution.seriesResistanceOhm) ??
    STANDARD_SERIES_RESISTORS[2]

  // Depletion layer visual half-width (narrows in forward bias, widens in reverse bias)
  const depletionHalfWidth = isForward
    ? Math.max(2, 13 * Math.max(0.12, 1 - solution.diodeVoltageExactV / Math.max(diode.nominalKneeVolts, 0.2)))
    : Math.min(26, 13 + solution.supplyMagnitudeV * 0.5)

  // Current flow animation duration inversely tied to log current magnitude
  const showFlow = isForward ? solution.currentMaExact > 0.05 : Math.abs(solution.currentUaExact) >= 0.5
  const flowDurationSec = isForward
    ? Math.max(0.35, 3.2 - Math.log10(1 + Math.max(0, solution.currentMaExact) * 6) * 1.45)
    : 5.5

  const handlePick = (key: ComponentKey) => {
    setSelected(key)
    onSelectComponent?.(key)
  }

  const vDisplay = `${formatReading(solution.voltmeterReadingV, spec.voltmeterResolutionV)} V`
  const iRes = solution.ammeterAutoRanged ? 0.1 : spec.ammeterResolutionDisplay
  const iDisplay = `${formatReading(solution.ammeterReadingDisplay, iRes)} ${solution.ammeterUnit}`
  const supplyDisplay = `${isForward ? '+' : '−'}${solution.supplyMagnitudeV.toFixed(isForward ? 2 : 1)} V`

  const inspectorInfo: Record<ComponentKey, { title: string; subtitle: string; detail: string; metric: string }> = {
    supply: {
      title: 'Variable DC Power Supply',
      subtitle: isForward ? 'Forward-bias polarity (+ to Anode)' : 'Reverse-bias polarity (− to Anode)',
      detail:
        'Sets the loop EMF across the series resistor and diode. Click the Polarity Switch on the schematic to reverse terminals safely.',
      metric: `Vs = ${supplyDisplay} · Range: ${isForward ? '0–5 V' : '0–25 V'}`,
    },
    resistor: {
      title: `Current-Limiting Resistor (${resistorMeta.label})`,
      subtitle: `Color bands: ${resistorMeta.colorBands.join(' · ')}`,
      detail:
        'Limits diode forward current to prevent thermal runaway. By Kirchhoff’s Voltage Law, Vr = Vs − Vd.',
      metric: `Vr = ${solution.resistorVoltageExactV.toFixed(3)} V · P = ${(
        Math.abs(solution.resistorVoltageExactV * solution.currentExactA) * 1000
      ).toFixed(2)} mW`,
    },
    ammeter: {
      title: `Series ${spec.ammeterLabel} (${spec.ammeterUnit})`,
      subtitle: `Idealized Rₐ ≈ 0 Ω · Res: ${iRes} ${solution.ammeterUnit}`,
      detail: isForward
        ? 'Measures conventional forward current (mA) in series with the diode. Automatically notes range shift above 20 mA.'
        : 'High-sensitivity microammeter (µA) measures tiny reverse saturation and surface leakage current.',
      metric: `I = ${iDisplay} (${(currentMagA * (isForward ? 1e3 : 1e6)).toFixed(3)} ${solution.ammeterUnit} exact)`,
    },
    diode: {
      title: `${diode.name} (${diode.partExample})`,
      subtitle: isForward
        ? 'Depletion region narrowed — majority carriers cross junction'
        : 'Depletion region widened — only minority & leakage current flows',
      detail: `Barrier model uses Shockley equation with Is0 = ${diode.is0Amps.toExponential(1)} A, η = ${diode.idealityFactor}, Eg = ${diode.bandgapEv} eV, rb = ${diode.bulkResistanceOhm} Ω.`,
      metric: `Vd = ${vDisplay} · rd = ${
        solution.dynamicResistanceExactOhm > 1e5
          ? `${(solution.dynamicResistanceExactOhm / 1e6).toFixed(2)} MΩ`
          : `${solution.dynamicResistanceExactOhm.toFixed(1)} Ω`
      } · Pd = ${(solution.powerExactW * 1000).toFixed(2)} mW`,
    },
    voltmeter: {
      title: 'Parallel Digital Voltmeter (V)',
      subtitle: `Idealized Rv → ∞ · Res: ${spec.voltmeterResolutionV} V`,
      detail:
        'Connected directly across the diode anode and cathode terminals so it measures Vd without including the resistor voltage drop.',
      metric: `Vd = ${vDisplay} · Range: ${spec.voltmeterRangeLabel}`,
    },
  }

  const activeInfo = inspectorInfo[selected]

  return (
    <div className="rounded-xl border border-rule bg-panel shadow-xs">
      {/* Top schematic header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span
            className={`h-2.5 w-2.5 rounded-full ${isForward ? 'bg-lead-pos' : 'bg-sky-600'}`}
            aria-hidden="true"
          />
          <h2 className="text-sm font-bold text-ink">
            Interactive Test Circuit
          </h2>
          <span className="rounded border border-rule bg-panel-subtle px-2 py-0.5 font-mono text-[11px] font-semibold text-ink-muted">
            {isForward ? 'Forward Bias' : 'Reverse Bias'}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleBias}
          className="rounded-lg border border-rule bg-panel-subtle px-2.5 py-1 text-xs font-semibold text-ink transition hover:border-lab-primary-border hover:bg-lab-primary-soft hover:text-lab-primary"
        >
          Flip Bias Polarity ({isForward ? '→ Reverse' : '→ Forward'})
        </button>
      </div>

      {/* Main SVG Workbench Canvas */}
      <div className="relative bg-[#f6f8f7] px-2 py-3 sm:px-4">
        <svg
          viewBox="0 0 760 365"
          className="mx-auto h-auto w-full max-w-3xl select-none"
          role="img"
          aria-label={`Interactive PN junction diode circuit diagram in ${bias} bias. Supply voltage ${supplyDisplay}, diode voltage ${vDisplay}, circuit current ${iDisplay}.`}
        >
          <defs>
            <pattern id="breadboard-dots" width="22" height="22" patternUnits="userSpaceOnUse">
              <circle cx="11" cy="11" r="1" fill="#c6d0cb" />
            </pattern>
            <filter id="panel-shadow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#162127" floodOpacity="0.12" />
            </filter>
          </defs>

          {/* Subtle laboratory bench surface */}
          <rect x="6" y="6" width="748" height="353" rx="14" fill="url(#breadboard-dots)" stroke="#d6deda" strokeWidth="1" />

          {/* Main Loop Conductors */}
          {/* Top positive/active lead from supply top -> Resistor -> Ammeter -> Diode anode */}
          <path
            d="M 122 140 L 122 78 L 620 78 L 620 142"
            fill="none"
            stroke={isForward ? '#c23b2b' : '#243647'}
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Bottom return lead from diode cathode -> supply bottom */}
          <path
            d="M 620 232 L 620 304 L 122 304 L 122 250"
            fill="none"
            stroke={isForward ? '#243647' : '#c23b2b'}
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Voltmeter parallel branch leads around diode */}
          <path
            d="M 620 112 L 496 112 L 496 154 M 496 220 L 496 266 L 620 266"
            fill="none"
            stroke="#5a6c73"
            strokeWidth="2.5"
            strokeDasharray="6 4"
            strokeLinejoin="round"
          />
          <circle cx="620" cy="112" r="4.5" fill="#162127" />
          <circle cx="620" cy="266" r="4.5" fill="#162127" />

          {/* Animated Conventional Current Flow Overlay */}
          {showFlow && (
            <g>
              <path
                d="M 122 140 L 122 78 L 620 78 L 620 142"
                fill="none"
                stroke="#fde047"
                strokeWidth="2.5"
                strokeDasharray="5 23"
                strokeLinecap="round"
                className="animate-current-flow"
                style={
                  {
                    '--flow-duration': `${flowDurationSec.toFixed(2)}s`,
                    animationDirection: isForward ? 'normal' : 'reverse',
                    opacity: isForward ? 0.95 : 0.65,
                  } as React.CSSProperties
                }
              />
              <path
                d="M 620 232 L 620 304 L 122 304 L 122 250"
                fill="none"
                stroke="#fde047"
                strokeWidth="2.5"
                strokeDasharray="5 23"
                strokeLinecap="round"
                className="animate-current-flow"
                style={
                  {
                    '--flow-duration': `${flowDurationSec.toFixed(2)}s`,
                    animationDirection: isForward ? 'normal' : 'reverse',
                    opacity: isForward ? 0.95 : 0.65,
                  } as React.CSSProperties
                }
              />
            </g>
          )}

          {/* Banana jack binding posts */}
          <circle cx="122" cy="140" r="6" fill={isForward ? '#c23b2b' : '#243647'} stroke="#fff" strokeWidth="1.5" />
          <circle cx="122" cy="250" r="6" fill={isForward ? '#243647' : '#c23b2b'} stroke="#fff" strokeWidth="1.5" />

          {/* 1. VARIABLE DC POWER SUPPLY */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect variable DC power supply"
            onClick={() => handlePick('supply')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handlePick('supply')}
            className="cursor-pointer focus:outline-none"
            filter="url(#panel-shadow)"
          >
            <rect
              x="44"
              y="140"
              width="156"
              height="110"
              rx="10"
              fill="#1f2a33"
              stroke={selected === 'supply' ? '#0f5c52' : '#3a4b58'}
              strokeWidth={selected === 'supply' ? 3 : 1.5}
            />
            <text x="122" y="159" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#b7c6ce" letterSpacing="0.06em">
              DC POWER SUPPLY
            </text>
            {/* LCD inside PSU */}
            <rect x="64" y="168" width="116" height="32" rx="5" fill="#17231b" stroke="#314737" strokeWidth="1" />
            <text x="122" y="190" textAnchor="middle" fontSize="16" fontFamily="monospace" fontWeight="700" fill="#d7f29e">
              {supplyDisplay}
            </text>
            {/* Polarity indicators */}
            <text x="122" y="217" textAnchor="middle" fontSize="10" fontFamily="sans-serif" fontWeight="600" fill="#d3dee3">
              Top: {isForward ? '+ (Red)' : '− (Black)'}
            </text>
            <text x="122" y="233" textAnchor="middle" fontSize="10" fontFamily="sans-serif" fontWeight="600" fill="#9fb0b8">
              Bot: {isForward ? '− (Black)' : '+ (Red)'}
            </text>
          </g>

          {/* Polarity Sign Badges next to PSU leads */}
          <text x="137" y="129" fontSize="14" fontWeight="800" fill={isForward ? '#c23b2b' : '#243647'}>
            {isForward ? '+' : '−'}
          </text>
          <text x="137" y="274" fontSize="14" fontWeight="800" fill={isForward ? '#243647' : '#c23b2b'}>
            {isForward ? '−' : '+'}
          </text>

          {/* 2. SERIES CURRENT-LIMITING RESISTOR */}
          <g
            role="button"
            tabIndex={0}
            aria-label={`Inspect series resistor ${resistorMeta.label}`}
            onClick={() => handlePick('resistor')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handlePick('resistor')}
            className="cursor-pointer focus:outline-none"
            filter="url(#panel-shadow)"
          >
            <rect
              x="212"
              y="52"
              width="124"
              height="52"
              rx="10"
              fill="#f1e4c9"
              stroke={selected === 'resistor' ? '#0f5c52' : '#bda881'}
              strokeWidth={selected === 'resistor' ? 3 : 1.5}
            />
            {/* Color code bands */}
            {resistorMeta.colorBands.slice(0, 3).map((color, idx) => (
              <rect
                key={`${color}-${idx}`}
                x={236 + idx * 19}
                y={53}
                width={9}
                height={50}
                fill={BAND_COLORS[color] ?? '#333'}
              />
            ))}
            <rect x={306} y={53} width={7} height={50} fill={BAND_COLORS[resistorMeta.colorBands[3]] ?? '#ca8a04'} />
            <text x="274" y="42" textAnchor="middle" fontSize="11.5" fontFamily="monospace" fontWeight="700" fill="#162127">
              Rₛ = {resistorMeta.label}
            </text>
            <text x="274" y="121" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#4b5c63">
              Vr = {solution.resistorVoltageExactV.toFixed(2)} V
            </text>
          </g>

          {/* 3. SERIES AMMETER (mA / µA) */}
          <g
            role="button"
            tabIndex={0}
            aria-label={`Inspect series ${spec.ammeterLabel}`}
            onClick={() => handlePick('ammeter')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handlePick('ammeter')}
            className="cursor-pointer focus:outline-none"
            filter="url(#panel-shadow)"
          >
            <circle
              cx="458"
              cy="78"
              r="40"
              fill="#1f2a33"
              stroke={selected === 'ammeter' ? '#0f5c52' : '#3a4b58'}
              strokeWidth={selected === 'ammeter' ? 3.5 : 2}
            />
            <circle cx="458" cy="78" r="32" fill={isForward ? '#18231c' : '#231e15'} />
            <text x="458" y="65" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill={isForward ? '#8ac08e' : '#f2be67'}>
              {spec.ammeterUnit}
            </text>
            <text x="458" y="86" textAnchor="middle" fontSize="12.5" fontFamily="monospace" fontWeight="700" fill={isForward ? '#d7f29e' : '#ffcf70'}>
              {formatReading(solution.ammeterReadingDisplay, iRes)}
            </text>
            <text x="458" y="102" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#90a49b">
              AMMETER
            </text>
          </g>

          {/* 4. PARALLEL VOLTMETER (V) */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect parallel digital voltmeter"
            onClick={() => handlePick('voltmeter')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handlePick('voltmeter')}
            className="cursor-pointer focus:outline-none"
            filter="url(#panel-shadow)"
          >
            <circle
              cx="496"
              cy="188"
              r="36"
              fill="#1f2a33"
              stroke={selected === 'voltmeter' ? '#0f5c52' : '#3a4b58'}
              strokeWidth={selected === 'voltmeter' ? 3.5 : 2}
            />
            <circle cx="496" cy="188" r="29" fill="#18231c" />
            <text x="496" y="176" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#8ac08e">
              V
            </text>
            <text x="496" y="196" textAnchor="middle" fontSize="12" fontFamily="monospace" fontWeight="700" fill="#d7f29e">
              {formatReading(solution.voltmeterReadingV, spec.voltmeterResolutionV)}
            </text>
            <text x="496" y="210" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="#90a49b">
              VOLTMETER
            </text>
          </g>

          {/* 5. PN JUNCTION DIODE (Schematic + Live Depletion Layer Bar) */}
          <g
            role="button"
            tabIndex={0}
            aria-label={`Inspect ${diode.name}`}
            onClick={() => handlePick('diode')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handlePick('diode')}
            className="cursor-pointer focus:outline-none"
            filter="url(#panel-shadow)"
          >
            <rect
              x="570"
              y="142"
              width="148"
              height="90"
              rx="10"
              fill="#ffffff"
              stroke={selected === 'diode' ? '#0f5c52' : '#b7c4be'}
              strokeWidth={selected === 'diode' ? 3 : 1.5}
            />
            {/* Diode schematic triangle + cathode bar aligned vertically on lead x=620 */}
            <polygon
              points="601,164 639,164 620,202"
              fill={isForward && solution.currentMaExact > 0.2 ? '#d9ece7' : '#edf2f0'}
              stroke="#162127"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <line x1="600" y1="204" x2="640" y2="204" stroke="#162127" strokeWidth="3.5" strokeLinecap="round" />

            {/* Anode / Cathode labels */}
            <text x="583" y="160" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#c23b2b">
              A (+)
            </text>
            <text x="583" y="224" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#243647">
              K (−)
            </text>

            {/* Live P-N Junction & Depletion Zone Mini-Cutaway */}
            <g transform="translate(658, 152)">
              <rect x="0" y="0" width="46" height="68" rx="4" fill="#edf2f0" stroke="#a6b5af" strokeWidth="1" />
              {/* P-type top */}
              <rect x="1" y="1" width="44" height="33" rx="3" fill="#e28e83" />
              {/* N-type bottom */}
              <rect x="1" y="34" width="44" height="33" rx="3" fill="#7aa6c2" />
              {/* Dynamic Depletion Layer */}
              <rect
                x="1"
                y={34 - depletionHalfWidth}
                width="44"
                height={depletionHalfWidth * 2}
                fill="#f8faf9"
                fillOpacity="0.92"
                stroke="#4b5c63"
                strokeDasharray="2 2"
                strokeWidth="0.9"
              />
              <text x="23" y="14" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f1712">
                P
              </text>
              <text x="23" y="62" textAnchor="middle" fontSize="9" fontWeight="700" fill="#133447">
                N
              </text>
              <text x="23" y="37" textAnchor="middle" fontSize="7" fontFamily="monospace" fontWeight="700" fill="#4b5c63">
                W
              </text>
            </g>

            {/* Part badge */}
            <text x="644" y="250" textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="700" fill="#0f5c52">
              {diode.symbol} Diode · T={solution.temperatureC.toFixed(0)}°C
            </text>
          </g>

          {/* Direction caption */}
          <text x="380" y="334" textAnchor="middle" fontSize="11" fontWeight="600" fill="#4b5c63">
            {showFlow
              ? isForward
                ? `Conventional current flows clockwise: +Supply → Rₛ → mA → Diode (A→K) → −Supply`
                : `Very small reverse leakage (${Math.abs(solution.currentUaExact).toFixed(2)} µA) flows counter-clockwise`
              : 'Zero measurable current flow (open barrier / 0 V supply)'}
          </text>
        </svg>
      </div>

      {/* Selected Component Inspector Strip */}
      <div className="border-t border-rule bg-panel-subtle px-4 py-3">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
          <div className="min-w-0">
            <p className="text-xs font-bold text-ink">
              {activeInfo.title}
              <span className="ml-2 font-normal text-ink-muted">— {activeInfo.subtitle}</span>
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{activeInfo.detail}</p>
          </div>
          <div className="shrink-0 rounded-md border border-rule bg-panel px-2.5 py-1.5 font-mono text-[11px] font-semibold text-lab-primary tabular-nums">
            {activeInfo.metric}
          </div>
        </div>
      </div>
    </div>
  )
}
