import { useState } from 'react'
import type { EnergyGapSolution, ThermalAction } from '../physics/energyGapModel'
import { CHAMBER_SPEC } from '../physics/energyGapPresets'

type ApparatusPartKey =
  | 'chamber'
  | 'sample'
  | 'thermometer'
  | 'supply'
  | 'voltmeter'
  | 'ammeter'
  | 'stand'

interface EnergyGapApparatusProps {
  solution: EnergyGapSolution
  materialLabel: string
  thermalAction: ThermalAction
  compact?: boolean
}

export function EnergyGapApparatus({
  solution,
  materialLabel,
  thermalAction,
  compact = false,
}: EnergyGapApparatusProps) {
  const [selected, setSelected] = useState<ApparatusPartKey>('sample')

  const tempFrac = Math.max(
    0,
    Math.min(
      1,
      (solution.temperatureC - CHAMBER_SPEC.minTempC) /
        (CHAMBER_SPEC.maxTempC - CHAMBER_SPEC.minTempC),
    ),
  )

  // Oil bath amber tint deepens smoothly with temperature
  const bathFill = `rgb(${Math.round(238 + tempFrac * 12)}, ${Math.round(224 - tempFrac * 56)}, ${Math.round(182 - tempFrac * 88)})`
  const coilStroke = thermalAction === 'heating' ? '#f97316' : tempFrac > 0.45 ? '#b45309' : '#64748b'

  // Thermometer column height
  const bulbY = 216
  const maxColH = 112
  const colH = 22 + tempFrac * (maxColH - 22)
  const colTopY = bulbY - colH

  const isHeating = thermalAction === 'heating'
  const isCooling = thermalAction === 'cooling'

  const inspector: Record<
    ApparatusPartKey,
    { title: string; subtitle: string; detail: string; metric: string }
  > = {
    chamber: {
      title: 'Thermostat Silicone-Oil Heating Chamber',
      subtitle: isHeating
        ? 'Heating coils ON (raising temperature)'
        : isCooling
          ? 'Coils OFF — cooling naturally'
          : 'Steady / holding bath temperature',
      detail:
        'Uses electrically heated silicone oil (safer up to 120 °C than water) to heat the semiconductor sample uniformly.',
      metric: `T = ${solution.temperatureC.toFixed(1)} °C (${solution.temperatureK.toFixed(2)} K)`,
    },
    sample: {
      title: `Intrinsic Semiconductor Sample (${materialLabel})`,
      subtitle: `Model Eg = ${solution.energyGapEv.toFixed(2)} eV`,
      detail:
        'Increasing thermal energy excites more electrons across the forbidden gap from valence to conduction band, lowering R exponentially.',
      metric: `R = V/I = ${solution.resistanceMeasuredOhm.toLocaleString()} Ω`,
    },
    thermometer: {
      title: 'Digital / Mercury Temperature Sensor',
      subtitle: `Resolution: ±${CHAMBER_SPEC.thermometerResolutionC} °C`,
      detail:
        'Positioned adjacent to the semiconductor sample inside the oil bath to track true absolute temperature T (in Kelvin).',
      metric: `${solution.temperatureK.toFixed(2)} K`,
    },
    supply: {
      title: 'Regulated DC Power Supply',
      subtitle: `Constant low-voltage bias (${CHAMBER_SPEC.minBiasV}–${CHAMBER_SPEC.maxBiasV} V)`,
      detail:
        'Applies a small DC bias across the sample in series with the ammeter to minimize Joule self-heating error.',
      metric: `V_bias = ${solution.voltmeterReadingV.toFixed(2)} V`,
    },
    voltmeter: {
      title: 'Digital Voltmeter (Parallel)',
      subtitle: `Resolution: ±${CHAMBER_SPEC.voltmeterResolutionV} V`,
      detail:
        'Connected in parallel across the semiconductor sample terminals to measure the exact potential drop V.',
      metric: `${solution.voltmeterReadingV.toFixed(2)} V`,
    },
    ammeter: {
      title: 'Digital Milliammeter (Series)',
      subtitle: `Resolution: ±${CHAMBER_SPEC.ammeterResolutionMA} mA (1 µA)`,
      detail:
        'Measures the rising current I through the sample as temperature elevates carrier density. Resistance follows R = V / I.',
      metric: `${solution.ammeterReadingMA.toFixed(3)} mA`,
    },
    stand: {
      title: 'Retort Stand & Insulated Sample Holder',
      subtitle: 'Keeps probe suspended clear of heater coils',
      detail:
        'Prevents direct contact with the hot chamber bottom so the sample stays in thermal equilibrium with the oil bath.',
      metric: `Status: ${thermalAction.toUpperCase()}`,
    },
  }

  const info = inspector[selected]

  return (
    <div className="rounded-xl border border-rule bg-panel shadow-xs">
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                isHeating ? 'bg-orange-500' : isCooling ? 'bg-sky-500' : 'bg-slate-400'
              }`}
              aria-hidden="true"
            />
            <h2 className="text-sm font-bold text-ink">
              Interactive Heating Chamber &amp; R = V/I Measurement Circuit
            </h2>
            <span
              className={`rounded border px-2 py-0.5 font-mono text-[11px] font-bold ${
                isHeating
                  ? 'border-orange-200 bg-orange-50 text-orange-700'
                  : isCooling
                    ? 'border-sky-200 bg-sky-50 text-sky-700'
                    : 'border-rule bg-panel-subtle text-ink-muted'
              }`}
            >
              {isHeating ? 'HEATING ↑' : isCooling ? 'COOLING ↓' : 'STEADY'}
            </span>
          </div>
          <span className="font-mono text-[11px] text-ink-soft">
            Click any component to inspect
          </span>
        </div>
      )}

      <div className="bg-[#f4f7f5] px-2 py-3 sm:px-4">
        <svg
          viewBox="0 0 760 336"
          className="mx-auto h-auto w-full max-w-3xl select-none"
          role="img"
          aria-label={`Semiconductor energy gap oil-bath apparatus with ${materialLabel} sample at ${solution.temperatureC.toFixed(1)} degrees Celsius reading ${solution.voltmeterReadingV.toFixed(2)} volts, ${solution.ammeterReadingMA.toFixed(3)} milliamps, and resistance ${solution.resistanceMeasuredOhm} ohms.`}
        >
          <rect x="6" y="6" width="748" height="324" rx="12" fill="#eef3f1" stroke="#d3dcd8" strokeWidth="1" />
          {/* Lab bench */}
          <rect x="24" y="298" width="712" height="16" rx="4" fill="#2a3842" />

          {/* 1. RETORT STAND */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect retort stand and sample holder"
            onClick={() => setSelected('stand')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('stand')}
            className="cursor-pointer focus:outline-none"
          >
            <rect x="44" y="284" width="110" height="14" rx="2" fill="#3a4b56" />
            <rect x="64" y="42" width="10" height="244" fill="#526572" />
            <rect x="62" y="64" width="218" height="9" rx="2" fill={selected === 'stand' ? '#0f5c52' : '#647785'} />
            <rect x="168" y="60" width="13" height="17" rx="2" fill="#2a3842" />
            <rect x="246" y="60" width="13" height="17" rx="2" fill="#2a3842" />
          </g>

          {/* 2. OIL-BATH HEATING CHAMBER */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect thermostat oil-bath heating chamber"
            onClick={() => setSelected('chamber')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('chamber')}
            className="cursor-pointer focus:outline-none"
          >
            {/* Outer insulated casing */}
            <rect
              x="132"
              y="108"
              width="192"
              height="190"
              rx="10"
              fill="#1f2a33"
              stroke={selected === 'chamber' ? '#0f5c52' : '#3d4f5c'}
              strokeWidth={selected === 'chamber' ? 3 : 1.8}
            />
            {/* Inner bath glass window */}
            <rect x="148" y="122" width="160" height="122" rx="6" fill="#f8fafc" stroke="#647f8a" strokeWidth="1.5" />
            {/* Silicone oil level */}
            <rect x="150" y="138" width="156" height="104" rx="4" fill={bathFill} fillOpacity="0.82" />
            {/* Heating coil */}
            <path
              d="M 162 232 Q 174 218 186 232 T 210 232 T 234 232 T 258 232 T 282 232 T 296 226"
              fill="none"
              stroke={coilStroke}
              strokeWidth="4"
              strokeLinecap="round"
            />
            {/* Control panel strip */}
            <text x="218" y="270" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#d3dee3">
              OIL-BATH CHAMBER
            </text>
            <text x="218" y="284" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#fbbf24">
              {solution.temperatureC.toFixed(1)} °C · {solution.temperatureK.toFixed(2)} K
            </text>
            <circle cx="302" cy="272" r="6" fill={isHeating ? '#f97316' : '#475569'} />
          </g>

          {/* 3. THERMOMETER */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect thermometer sensor"
            onClick={() => setSelected('thermometer')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('thermometer')}
            className="cursor-pointer focus:outline-none"
          >
            <rect
              x="169"
              y="72"
              width="11"
              height="148"
              rx="5.5"
              fill="#ffffff"
              stroke={selected === 'thermometer' ? '#0f5c52' : '#64748b'}
              strokeWidth={selected === 'thermometer' ? 2.5 : 1.4}
            />
            <rect x="172" y={colTopY} width="5" height={colH} rx="2" fill="#dc2626" />
            <circle cx="174.5" cy={bulbY} r="7" fill="#dc2626" stroke="#991b1b" strokeWidth="1" />
            <text x="174.5" y="54" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#162127">
              Thermometer
            </text>
          </g>

          {/* 4. SEMICONDUCTOR SAMPLE */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect semiconductor sample"
            onClick={() => setSelected('sample')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('sample')}
            className="cursor-pointer focus:outline-none"
          >
            <rect x="249" y="72" width="7" height="122" rx="2" fill="#cbd5e1" stroke="#475569" strokeWidth="1" />
            {/* Crystal sample bar */}
            <rect
              x="234"
              y="194"
              width="37"
              height="18"
              rx="3"
              fill="#334155"
              stroke={selected === 'sample' ? '#0f5c52' : '#94a3b8'}
              strokeWidth={selected === 'sample' ? 3 : 1.5}
            />
            <text x="252.5" y="206.5" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#d7f29e">
              {materialLabel}
            </text>
            <text x="258" y="92" textAnchor="start" fontSize="9.5" fontWeight="700" fill="#0f5c52">
              {materialLabel} Sample
            </text>
          </g>

          {/* CIRCUIT WIRING: DC Supply -> Ammeter -> Sample -> back to Supply; Voltmeter across Sample */}
          {/* Top positive feed: Sample red lead -> Ammeter(+) -> Supply(+) */}
          <path
            d="M 250 72 C 250 26, 452 26, 452 80"
            fill="none"
            stroke="#c23b2b"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          {/* Ammeter(-) -> Supply(+) */}
          <path
            d="M 556 122 L 598 122 L 598 202"
            fill="none"
            stroke="#c23b2b"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          {/* Supply(-) -> bottom return -> Sample black lead */}
          <path
            d="M 255 72 C 255 38, 396 38, 396 250 L 598 250"
            fill="none"
            stroke="#243647"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          {/* Voltmeter parallel taps */}
          <path
            d="M 396 150 L 420 150"
            fill="none"
            stroke="#243647"
            strokeWidth="2.2"
          />
          <path
            d="M 396 176 L 420 176"
            fill="none"
            stroke="#c23b2b"
            strokeWidth="2.2"
            strokeDasharray="4 2"
          />

          {/* 5. DIGITAL AMMETER (mA, in series) */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect digital ammeter"
            onClick={() => setSelected('ammeter')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('ammeter')}
            className="cursor-pointer focus:outline-none"
          >
            <rect
              x="420"
              y="80"
              width="136"
              height="68"
              rx="10"
              fill="#1f2a33"
              stroke={selected === 'ammeter' ? '#0f5c52' : '#3d4f5c'}
              strokeWidth={selected === 'ammeter' ? 3 : 1.6}
            />
            <text x="488" y="99" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#cbd5e1">
              AMMETER (I)
            </text>
            <rect x="434" y="106" width="108" height="30" rx="4" fill="#18231c" stroke="#314737" />
            <text x="534" y="127" textAnchor="end" fontSize="15" fontFamily="monospace" fontWeight="700" fill="#d7f29e">
              {solution.ammeterReadingMA.toFixed(3)} mA
            </text>
            <circle cx="452" cy="80" r="4.5" fill="#c23b2b" stroke="#fff" strokeWidth="1" />
            <circle cx="556" cy="122" r="4.5" fill="#c23b2b" stroke="#fff" strokeWidth="1" />
          </g>

          {/* 6. DIGITAL VOLTMETER (V, in parallel) */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect digital voltmeter"
            onClick={() => setSelected('voltmeter')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('voltmeter')}
            className="cursor-pointer focus:outline-none"
          >
            <rect
              x="420"
              y="162"
              width="136"
              height="68"
              rx="10"
              fill="#1f2a33"
              stroke={selected === 'voltmeter' ? '#0f5c52' : '#3d4f5c'}
              strokeWidth={selected === 'voltmeter' ? 3 : 1.6}
            />
            <text x="488" y="181" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#cbd5e1">
              VOLTMETER (V)
            </text>
            <rect x="434" y="188" width="108" height="30" rx="4" fill="#18231c" stroke="#314737" />
            <text x="534" y="209" textAnchor="end" fontSize="15" fontFamily="monospace" fontWeight="700" fill="#fbbf24">
              {solution.voltmeterReadingV.toFixed(2)} V
            </text>
            <text x="488" y="242" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="#4b5c63">
              R = V/I = {solution.resistanceMeasuredOhm.toLocaleString()} Ω
            </text>
          </g>

          {/* 7. REGULATED DC POWER SUPPLY */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect DC power supply"
            onClick={() => setSelected('supply')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('supply')}
            className="cursor-pointer focus:outline-none"
          >
            <rect
              x="598"
              y="184"
              width="126"
              height="96"
              rx="10"
              fill="#1f2a33"
              stroke={selected === 'supply' ? '#0f5c52' : '#3d4f5c'}
              strokeWidth={selected === 'supply' ? 3 : 1.8}
            />
            <text x="661" y="206" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#cbd5e1">
              DC SUPPLY
            </text>
            <rect x="614" y="216" width="94" height="30" rx="4" fill="#18231c" stroke="#314737" />
            <text x="661" y="236" textAnchor="middle" fontSize="14" fontFamily="monospace" fontWeight="700" fill="#93c5fd">
              {solution.voltmeterReadingV.toFixed(2)} V DC
            </text>
            <text x="661" y="264" textAnchor="middle" fontSize="8.2" fontFamily="monospace" fill="#9fb2bf">
              Constant Low Bias
            </text>
            <circle cx="598" cy="202" r="4.5" fill="#c23b2b" stroke="#fff" strokeWidth="1" />
            <circle cx="598" cy="250" r="4.5" fill="#243647" stroke="#fff" strokeWidth="1" />
          </g>
        </svg>
      </div>

      {!compact && (
        <div className="border-t border-rule bg-panel-subtle px-4 py-3">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
            <div className="min-w-0">
              <p className="text-xs font-bold text-ink">
                {info.title}
                <span className="ml-2 font-normal text-ink-muted">— {info.subtitle}</span>
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{info.detail}</p>
            </div>
            <div className="shrink-0 rounded-md border border-rule bg-panel px-2.5 py-1.5 font-mono text-[11px] font-semibold text-lab-primary tabular-nums">
              {info.metric}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
