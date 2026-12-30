import { useState } from 'react'
import type { ThermistorSolution } from '../physics/thermistorModel'
import { WATER_BATH_SPEC } from '../physics/thermistorPresets'

export type ThermalAction = 'idle' | 'heating' | 'cooling'
type BathPartKey = 'heater' | 'bath' | 'thermistor' | 'thermometer' | 'ohmmeter' | 'stand'

interface WaterBathDiagramProps {
  solution: ThermistorSolution
  thermalAction: ThermalAction
  compact?: boolean
}

export function WaterBathDiagram({
  solution,
  thermalAction,
  compact = false,
}: WaterBathDiagramProps) {
  const [selected, setSelected] = useState<BathPartKey>('thermistor')

  const tempFrac = Math.max(
    0,
    Math.min(
      1,
      (solution.temperatureC - WATER_BATH_SPEC.minTempC) /
        (WATER_BATH_SPEC.maxTempC - WATER_BATH_SPEC.minTempC),
    ),
  )

  // Water tint smoothly shifts from cool aqua (25 °C) toward warm amber-teal (85 °C)
  const waterR = Math.round(145 + tempFrac * 92)
  const waterG = Math.round(210 - tempFrac * 35)
  const waterB = Math.round(230 - tempFrac * 70)
  const waterFill = `rgb(${waterR}, ${waterG}, ${waterB})`

  // Thermometer liquid column height
  const bulbY = 230
  const maxColH = 128
  const colH = 26 + tempFrac * (maxColH - 26)
  const colTopY = bulbY - colH

  const isHeating = thermalAction === 'heating'
  const isCooling = thermalAction === 'cooling'

  const inspector: Record<BathPartKey, { title: string; subtitle: string; detail: string; metric: string }> = {
    heater: {
      title: 'Temperature-Controlled Electric Heater Plate',
      subtitle: isHeating ? 'Heating ON (raising bath temperature)' : isCooling ? 'Heater OFF — Cooling naturally' : 'Idle / Holding temperature',
      detail: 'Warms the glass beaker water bath gradually up to a safe maximum of 85.0 °C (below boiling point).',
      metric: `Status: ${thermalAction.toUpperCase()}`,
    },
    bath: {
      title: 'Stirred Water Bath & Glass Beaker',
      subtitle: `Safe lab range: ${WATER_BATH_SPEC.minTempC}–${WATER_BATH_SPEC.maxTempC} °C`,
      detail: 'Provides uniform thermal contact so the thermometer bulb and NTC thermistor bead share the same equilibrium temperature T.',
      metric: `T = ${solution.temperatureC.toFixed(1)} °C (${solution.temperatureK.toFixed(2)} K)`,
    },
    thermistor: {
      title: 'NTC Thermistor Glass-Bead Probe',
      subtitle: `R₀ = ${solution.r0Ohm.toLocaleString()} Ω · β = ${solution.betaKelvin} K`,
      detail: 'Semiconductor oxide bead whose charge carrier concentration rises exponentially with T, causing resistance R to drop sharply.',
      metric: `R = ${solution.resistanceReadingOhm.toLocaleString()} Ω · α = ${solution.alphaPctPerC.toFixed(2)}%/°C`,
    },
    thermometer: {
      title: 'Precision Thermometer / Digital Sensor',
      subtitle: `Resolution: ±${WATER_BATH_SPEC.thermometerResolutionC} °C`,
      detail: 'Positioned at the same depth as the thermistor bead to minimize thermal gradient errors between sensor and sample.',
      metric: `${solution.temperatureC.toFixed(1)} °C (${solution.temperatureK.toFixed(2)} K)`,
    },
    ohmmeter: {
      title: 'Digital Multimeter / Ohmmeter (Ω)',
      subtitle: `Low-current DC measurement · Res: ±${WATER_BATH_SPEC.ohmmeterResolutionOhm} Ω`,
      detail: 'Sends a tiny known test current (internal DC bias) through the thermistor to display live resistance without self-heating.',
      metric: `R = ${solution.resistanceReadingOhm.toLocaleString()} Ω`,
    },
    stand: {
      title: 'Retort Stand, Clamp & Insulated Leads',
      subtitle: 'Holds probes clear of beaker base',
      detail: 'Prevents the thermistor bead or thermometer bulb from resting on the hot glass bottom, avoiding localized overheating error.',
      metric: `dR/dT = ${solution.dRdTOhmPerK.toFixed(1)} Ω/K`,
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
              Interactive Water-Bath &amp; Thermistor Setup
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
          viewBox="0 0 760 330"
          className="mx-auto h-auto w-full max-w-3xl select-none"
          role="img"
          aria-label={`Thermistor water-bath apparatus at ${solution.temperatureC.toFixed(1)} degrees Celsius (${solution.temperatureK.toFixed(2)} K) reading ${solution.resistanceReadingOhm} ohms on the digital ohmmeter.`}
        >
          <defs>
            <linearGradient id="beaker-glass" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
              <stop offset="15%" stopColor="#e2eff2" stopOpacity="0.18" />
              <stop offset="85%" stopColor="#e2eff2" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#b9d1d8" stopOpacity="0.5" />
            </linearGradient>
          </defs>

          <rect x="6" y="6" width="748" height="318" rx="12" fill="#eef3f1" stroke="#d3dcd8" strokeWidth="1" />
          {/* Bench top */}
          <rect x="28" y="294" width="704" height="16" rx="4" fill="#2a3842" />

          {/* 1. RETORT STAND & CLAMP */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect retort stand and clamp"
            onClick={() => setSelected('stand')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('stand')}
            className="cursor-pointer focus:outline-none"
          >
            <rect x="52" y="280" width="128" height="14" rx="2" fill="#3a4b56" />
            <rect x="78" y="42" width="10" height="240" fill="#526572" />
            <rect x="76" y="64" width="222" height="10" rx="2" fill={selected === 'stand' ? '#0f5c52' : '#647785'} />
            <rect x="192" y="61" width="14" height="18" rx="2" fill="#2a3842" />
            <rect x="268" y="61" width="14" height="18" rx="2" fill="#2a3842" />
          </g>

          {/* 2. HEATER PLATE */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect water-bath heater plate"
            onClick={() => setSelected('heater')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('heater')}
            className="cursor-pointer focus:outline-none"
          >
            <rect
              x="166"
              y="252"
              width="210"
              height="42"
              rx="6"
              fill="#1f2a33"
              stroke={selected === 'heater' ? '#0f5c52' : '#3d4f5c'}
              strokeWidth={selected === 'heater' ? 3 : 1.5}
            />
            {/* Heating top plate surface */}
            <rect
              x="176"
              y="244"
              width="190"
              height="10"
              rx="3"
              fill={isHeating ? '#ea580c' : tempFrac > 0.45 ? '#b45309' : '#64748b'}
            />
            <text x="242" y="277" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#d3dee3">
              HEATER PLATE
            </text>
            <circle cx="350" cy="273" r="6" fill={isHeating ? '#fb923c' : '#475569'} />
          </g>

          {/* 3. GLASS BEAKER & WATER BATH */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect water bath beaker"
            onClick={() => setSelected('bath')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('bath')}
            className="cursor-pointer focus:outline-none"
          >
            {/* Water fill */}
            <rect x="188" y="138" width="166" height="104" rx="4" fill={waterFill} fillOpacity="0.65" />
            <ellipse cx="271" cy="138" rx="83" ry="6" fill={waterFill} fillOpacity="0.82" />

            {/* Subtle thermal convection ripples / steam */}
            {(isHeating || tempFrac > 0.55) && (
              <g opacity={isHeating ? 0.85 : 0.45}>
                <circle cx="222" cy="212" r="3" fill="#ffffff" />
                <circle cx="256" cy="196" r="2.5" fill="#ffffff" />
                <circle cx="308" cy="206" r="3.2" fill="#ffffff" />
                <circle cx="322" cy="176" r="2.2" fill="#ffffff" />
                <path d="M 225 126 Q 231 112 225 100" fill="none" stroke="#94a3b8" strokeWidth="1.6" strokeLinecap="round" />
                <path d="M 268 124 Q 274 108 268 94" fill="none" stroke="#94a3b8" strokeWidth="1.6" strokeLinecap="round" />
                <path d="M 314 126 Q 320 112 314 100" fill="none" stroke="#94a3b8" strokeWidth="1.6" strokeLinecap="round" />
              </g>
            )}

            {/* Glass walls */}
            <path
              d="M 184 114 L 184 240 Q 184 244 190 244 L 352 244 Q 358 244 358 240 L 358 114"
              fill="url(#beaker-glass)"
              stroke={selected === 'bath' ? '#0f5c52' : '#647f8a'}
              strokeWidth={selected === 'bath' ? 3 : 2.2}
            />
            <text x="150" y="182" textAnchor="end" fontSize="10" fontWeight="700" fill="#162127">
              Water Bath
            </text>
            <text x="150" y="196" textAnchor="end" fontSize="9.5" fontFamily="monospace" fill="#4b5c63">
              {solution.temperatureC.toFixed(1)}°C
            </text>
          </g>

          {/* 4. THERMOMETER */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect thermometer"
            onClick={() => setSelected('thermometer')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('thermometer')}
            className="cursor-pointer focus:outline-none"
          >
            <rect
              x="212"
              y="70"
              width="12"
              height="162"
              rx="6"
              fill="#ffffff"
              stroke={selected === 'thermometer' ? '#0f5c52' : '#64748b'}
              strokeWidth={selected === 'thermometer' ? 2.5 : 1.5}
            />
            {/* Liquid column */}
            <rect x="215.5" y={colTopY} width="5" height={colH} rx="2" fill="#dc2626" />
            <circle cx="218" cy={bulbY} r="7.5" fill="#dc2626" stroke="#991b1b" strokeWidth="1" />
            {/* Graduation ticks */}
            {Array.from({ length: 7 }, (_, i) => {
              const ty = 104 + i * 17
              return <line key={ty} x1="224" y1={ty} x2="230" y2={ty} stroke="#475569" strokeWidth="1" />
            })}
            <text x="218" y="54" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#162127">
              Thermometer
            </text>
          </g>

          {/* 5. NTC THERMISTOR PROBE & LEADS */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect NTC thermistor probe"
            onClick={() => setSelected('thermistor')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('thermistor')}
            className="cursor-pointer focus:outline-none"
          >
            {/* Probe sheath */}
            <rect x="292" y="70" width="8" height="146" rx="3" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.2" />
            {/* NTC Bead */}
            <ellipse
              cx="296"
              cy="222"
              rx="9"
              ry="7"
              fill="#1e293b"
              stroke={selected === 'thermistor' ? '#0f5c52' : '#475569'}
              strokeWidth={selected === 'thermistor' ? 3 : 1.5}
            />
            <text x="296" y="224.5" textAnchor="middle" fontSize="6" fontFamily="monospace" fontWeight="700" fill="#fbbf24">
              NTC
            </text>
            <text x="306" y="88" textAnchor="start" fontSize="9.5" fontWeight="700" fill="#0f5c52">
              NTC Thermistor
            </text>
          </g>

          {/* Connecting Wires to Digital Ohmmeter */}
          <path
            d="M 294 70 C 294 20, 448 20, 476 138"
            fill="none"
            stroke="#c23b2b"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M 299 70 C 299 30, 466 30, 476 202"
            fill="none"
            stroke="#243647"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* 6. DIGITAL MULTIMETER / OHMMETER (with internal low-current DC excitation) */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect digital ohmmeter"
            onClick={() => setSelected('ohmmeter')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('ohmmeter')}
            className="cursor-pointer focus:outline-none"
          >
            <rect
              x="476"
              y="76"
              width="216"
              height="182"
              rx="14"
              fill="#1f2a33"
              stroke={selected === 'ohmmeter' ? '#0f5c52' : '#3d4f5c'}
              strokeWidth={selected === 'ohmmeter' ? 3.5 : 2}
            />
            <text x="584" y="100" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#cbd5e1" letterSpacing="0.06em">
              DIGITAL OHMMETER (DMM)
            </text>
            {/* LCD */}
            <rect x="498" y="112" width="172" height="58" rx="6" fill="#18231c" stroke="#314737" strokeWidth="1.2" />
            <text x="656" y="146" textAnchor="end" fontSize="22" fontFamily="monospace" fontWeight="700" fill="#d7f29e">
              {solution.resistanceReadingOhm.toLocaleString()} Ω
            </text>
            <text x="506" y="162" fontSize="9" fontFamily="monospace" fill="#8ac08e">
              ln(R) = {solution.lnResistance.toFixed(3)} · α = {solution.alphaPctPerC.toFixed(2)}%/°C
            </text>

            {/* Range/Excitation label */}
            <circle cx="584" cy="202" r="24" fill="#2d3b46" stroke="#475569" strokeWidth="1.5" />
            <text x="584" y="206" textAnchor="middle" fontSize="13" fontFamily="monospace" fontWeight="700" fill="#fbbf24">
              Ω
            </text>
            <text x="584" y="242" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="#9fb2bf">
              Internal DC Bias · Res ±1 Ω
            </text>

            {/* Binding posts */}
            <circle cx="476" cy="138" r="5" fill="#c23b2b" stroke="#fff" strokeWidth="1.2" />
            <circle cx="476" cy="202" r="5" fill="#243647" stroke="#fff" strokeWidth="1.2" />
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
