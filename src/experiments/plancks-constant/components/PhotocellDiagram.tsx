import { useState } from 'react'
import { LIGHT_SOURCES } from '../physics/photoelectricPresets'
import type { PhotoelectricSolution } from '../physics/photoelectricModel'

type PhotocellPart = 'source' | 'cathode' | 'anode' | 'supply' | 'voltmeter' | 'microammeter'

interface PhotocellDiagramProps {
  solution: PhotoelectricSolution
  compact?: boolean
}

export function PhotocellDiagram({ solution, compact = false }: PhotocellDiagramProps) {
  const [selected, setSelected] = useState<PhotocellPart>('cathode')

  const srcMeta = LIGHT_SOURCES.find((l) => l.id === solution.colourId) ?? LIGHT_SOURCES[0]
  const photonCount = Math.max(2, Math.round((solution.intensityPct / 100) * 6))
  const electronCount = solution.isAboveThreshold
    ? Math.max(2, Math.round((solution.intensityPct / 100) * 6))
    : 0

  const isRetarding = solution.appliedVoltageV < -0.005
  const isAccelerating = solution.appliedVoltageV > 0.005

  // Fraction of vacuum gap electrons travel before being repelled when stopped
  const maxTravelPx = solution.isStopped
    ? solution.isAboveThreshold
      ? Math.max(24, Math.min(115, (solution.stoppingPotentialExactV / Math.max(0.1, solution.retardingVoltageV)) * 96))
      : 0
    : 148 // reaches collector anode

  const inspector: Record<PhotocellPart, { title: string; subtitle: string; detail: string; metric: string }> = {
    source: {
      title: `${srcMeta.label} Light Source`,
      subtitle: `Frequency ν = ${(srcMeta.frequencyHz / 1e14).toFixed(3)} × 10¹⁴ Hz`,
      detail: 'Emits photons of energy E = hν. Higher frequency increases Kmax and stopping potential; higher intensity increases photon flux only.',
      metric: `E = ${solution.photonEnergyEv.toFixed(3)} eV · I = ${solution.intensityPct}%`,
    },
    cathode: {
      title: 'Photosensitive Cathode (C)',
      subtitle: `Work function φ = ${solution.workFunctionEv.toFixed(2)} eV`,
      detail: solution.isAboveThreshold
        ? `Photon energy exceeds φ, ejecting photoelectrons with Kmax = ${solution.kMaxEv.toFixed(3)} eV.`
        : `Photon energy (${solution.photonEnergyEv.toFixed(2)} eV) is below φ (${solution.workFunctionEv.toFixed(2)} eV) — zero emission!`,
      metric: `ν₀ = ${(solution.thresholdFrequencyHz / 1e14).toFixed(2)} × 10¹⁴ Hz`,
    },
    anode: {
      title: 'Collector Electrode / Anode (A)',
      subtitle: isRetarding ? 'Negative (retarding) relative to cathode' : isAccelerating ? 'Positive (accelerating)' : 'Zero bias (0.00 V)',
      detail: solution.isStopped
        ? 'Retarding potential repels even the fastest photoelectrons before they reach A, bringing photocurrent to 0.00 µA.'
        : 'Collects emitted photoelectrons completing the external microammeter loop.',
      metric: solution.isStopped ? 'No electrons collected' : `I = ${solution.photocurrentReadingUa.toFixed(2)} µA`,
    },
    supply: {
      title: 'Variable DC Power Supply',
      subtitle: 'Reversible polarity (−2.00 V to +2.00 V)',
      detail: 'Applies either an accelerating voltage (+V) or a retarding potential (−V) across the photocell to locate stopping potential Vs.',
      metric: `V_applied = ${solution.appliedVoltageV >= 0 ? '+' : ''}${solution.appliedVoltageV.toFixed(2)} V`,
    },
    voltmeter: {
      title: 'Parallel Digital Voltmeter (V)',
      subtitle: 'Measures potential across A and C (Res: 0.01 V)',
      detail: 'Reads the exact collector potential; at the extinction point where I just hits 0.00 µA, Vs = |V_applied|.',
      metric: `Vs(theory) = ${solution.stoppingPotentialReadingV.toFixed(2)} V`,
    },
    microammeter: {
      title: 'Series Microammeter (µA)',
      subtitle: 'Reads photocurrent (Res: 0.01 µA)',
      detail: 'Responds proportionally to light intensity when above threshold and drops smoothly to 0.00 µA at the stopping potential.',
      metric: `I = ${solution.photocurrentReadingUa.toFixed(2)} µA`,
    },
  }

  const info = inspector[selected]

  return (
    <div className="rounded-xl border border-rule bg-panel shadow-xs">
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: srcMeta.colorHex }}
              aria-hidden="true"
            />
            <h2 className="text-sm font-bold text-ink">
              Interactive Vacuum Photocell &amp; Circuit Diagram
            </h2>
            <span
              className={`rounded border px-2 py-0.5 font-mono text-[11px] font-bold ${
                !solution.isAboveThreshold
                  ? 'border-red-200 bg-red-50 text-status-danger'
                  : solution.isStopped
                    ? 'border-amber-200 bg-amber-50 text-status-warn'
                    : 'border-emerald-200 bg-emerald-50 text-status-ok'
              }`}
            >
              {!solution.isAboveThreshold
                ? 'BELOW THRESHOLD'
                : solution.isStopped
                  ? 'STOPPED (I = 0)'
                  : 'CURRENT FLOWING'}
            </span>
          </div>
          <span className="font-mono text-[11px] text-ink-soft">
            Click any component to inspect
          </span>
        </div>
      )}

      <div className="bg-[#131b20] px-2 py-3 sm:px-4">
        <svg
          viewBox="0 0 780 350"
          className="mx-auto h-auto w-full select-none"
          role="img"
          aria-label={`Photocell circuit with ${srcMeta.label} light at ${(srcMeta.frequencyHz / 1e14).toFixed(3)} x 10^14 Hz, applied voltage ${solution.appliedVoltageV.toFixed(2)} V, photocurrent ${solution.photocurrentReadingUa.toFixed(2)} microamperes.`}
        >
          <defs>
            <linearGradient id="bulb-glass" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#d8f0f7" stopOpacity="0.22" />
              <stop offset="50%" stopColor="#ffffff" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#94c3d4" stopOpacity="0.18" />
            </linearGradient>
            <linearGradient id="beam-cone" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={srcMeta.glowHex} stopOpacity="0.58" />
              <stop offset="100%" stopColor={srcMeta.colorHex} stopOpacity="0.12" />
            </linearGradient>
          </defs>

          <rect x="6" y="6" width="768" height="338" rx="12" fill="#182228" stroke="#2d3c47" strokeWidth="1" />

          {/* External Circuit Wiring */}
          {/* Cathode C (left) down to DC supply left */}
          <path d="M 300 132 L 154 132 L 154 274 L 280 274" fill="none" stroke="#94a3b8" strokeWidth="3.5" strokeLinejoin="round" />
          {/* Anode A (right) through microammeter to DC supply right */}
          <path d="M 480 132 L 626 132 L 626 274 L 460 274" fill="none" stroke={isRetarding ? '#38bdf8' : '#ef4444'} strokeWidth="3.5" strokeLinejoin="round" />
          {/* Parallel Voltmeter leads */}
          <path d="M 206 132 L 206 208 L 282 208 M 498 208 L 574 208 L 574 132" fill="none" stroke="#64748b" strokeWidth="2" strokeDasharray="5 4" />
          <circle cx="206" cy="132" r="4" fill="#cbd5e1" />
          <circle cx="574" cy="132" r="4" fill="#cbd5e1" />

          {/* 1. INCIDENT LIGHT SOURCE & PHOTONS */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect incident light source"
            onClick={() => setSelected('source')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('source')}
            className="cursor-pointer focus:outline-none"
          >
            <polygon
              points="405,36 456,36 334,162 308,118"
              fill="url(#beam-cone)"
            />
            <rect
              x="388"
              y="18"
              width="86"
              height="26"
              rx="6"
              fill="#222e38"
              stroke={selected === 'source' ? '#38bdf8' : srcMeta.glowHex}
              strokeWidth="2"
            />
            <text x="431" y="34.5" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#ffffff">
              {srcMeta.label.toUpperCase()} LAMP
            </text>
            <text x="486" y="35" fontSize="10" fontFamily="monospace" fontWeight="700" fill={srcMeta.glowHex}>
              ν = {(srcMeta.frequencyHz / 1e14).toFixed(3)}×10¹⁴ Hz
            </text>

            {/* Incident Photon Wave Packets */}
            {Array.from({ length: photonCount }, (_, idx) => {
              const frac = (idx + 0.5) / photonCount
              const sx = 412 + frac * 34
              const sy = 44
              const ex = 316 + frac * 10
              const ey = 104 + frac * 48
              return (
                <g key={`ph-${idx}`}>
                  <line
                    x1={sx}
                    y1={sy}
                    x2={ex}
                    y2={ey}
                    stroke={srcMeta.glowHex}
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                    opacity="0.9"
                  />
                  <circle cx={(sx + ex) / 2} cy={(sy + ey) / 2} r="3.2" fill={srcMeta.glowHex} />
                </g>
              )
            })}
          </g>

          {/* 2. VACUUM PHOTOCELL HOUSING */}
          <ellipse
            cx="390"
            cy="132"
            rx="116"
            ry="62"
            fill="url(#bulb-glass)"
            stroke="#94c3d4"
            strokeWidth="2.2"
          />
          <text x="390" y="84" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="700" fill="#9fb8c4" letterSpacing="0.06em">
            EVACUATED QUARTZ PHOTOCELL
          </text>

          {/* 3. PHOTOSENSITIVE CATHODE (C) */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect photosensitive cathode"
            onClick={() => setSelected('cathode')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('cathode')}
            className="cursor-pointer focus:outline-none"
          >
            <path
              d="M 326 96 Q 294 132 326 168"
              fill="none"
              stroke={selected === 'cathode' ? '#38bdf8' : '#e2e8f0'}
              strokeWidth={selected === 'cathode' ? 8 : 6.5}
              strokeLinecap="round"
            />
            <text x="336" y="166" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="700" fill="#d7f29e">
              Cathode (C)
            </text>
          </g>

          {/* 4. ANODE / COLLECTOR (A) */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect anode collector electrode"
            onClick={() => setSelected('anode')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('anode')}
            className="cursor-pointer focus:outline-none"
          >
            <line
              x1="468"
              y1="104"
              x2="468"
              y2="156"
              stroke={selected === 'anode' ? '#38bdf8' : isRetarding ? '#38bdf8' : '#f87171'}
              strokeWidth="6"
              strokeLinecap="round"
            />
            <text x="440" y="166" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="700" fill="#f8fafc">
              Anode (A) {isRetarding ? '(−)' : isAccelerating ? '(+)' : '(0)'}
            </text>
          </g>

          {/* PHOTOELECTRONS (Emitted -> Collected or Repelled) */}
          {electronCount > 0 ? (
            Array.from({ length: electronCount }, (_, idx) => {
              const y = 108 + ((idx + 0.5) / electronCount) * 48
              const xStart = 320
              const xEnd = xStart + maxTravelPx
              return (
                <g key={`el-${idx}`}>
                  {solution.isStopped ? (
                    <path
                      d={`M ${xStart} ${y} Q ${(xStart + xEnd) / 2} ${y - 6} ${xEnd} ${y} Q ${(xStart + xEnd) / 2} ${y + 6} ${xStart + 10} ${y + 3}`}
                      fill="none"
                      stroke="#fbbf24"
                      strokeWidth="1.3"
                      strokeDasharray="3 3"
                    />
                  ) : (
                    <line
                      x1={xStart}
                      y1={y}
                      x2={xEnd}
                      y2={y}
                      stroke="#38bdf8"
                      strokeWidth="1.4"
                      strokeDasharray="4 4"
                    />
                  )}
                  <circle
                    cx={solution.isStopped ? xEnd : (xStart + xEnd) / 2}
                    cy={y}
                    r="4.2"
                    fill={solution.isStopped ? '#fbbf24' : '#38bdf8'}
                  />
                  <text
                    x={solution.isStopped ? xEnd : (xStart + xEnd) / 2}
                    y={y + 2.8}
                    textAnchor="middle"
                    fontSize="6.5"
                    fontWeight="800"
                    fill="#0f172a"
                  >
                    −
                  </text>
                </g>
              )
            })
          ) : (
            <text x="392" y="136" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#f87171">
              ν ≤ ν₀ · NO EMISSION
            </text>
          )}

          {/* 5. PARALLEL VOLTMETER */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect parallel voltmeter"
            onClick={() => setSelected('voltmeter')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('voltmeter')}
            className="cursor-pointer focus:outline-none"
          >
            <rect
              x="282"
              y="194"
              width="216"
              height="30"
              rx="6"
              fill="#1e293b"
              stroke={selected === 'voltmeter' ? '#38bdf8' : '#475569'}
              strokeWidth="1.8"
            />
            <text x="390" y="213" textAnchor="middle" fontSize="11.5" fontFamily="monospace" fontWeight="700" fill="#d7f29e">
              VOLTMETER: {solution.appliedVoltageV >= 0 ? '+' : ''}{solution.appliedVoltageV.toFixed(2)} V
            </text>
          </g>

          {/* 6. SERIES MICROAMMETER */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect series microammeter"
            onClick={() => setSelected('microammeter')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('microammeter')}
            className="cursor-pointer focus:outline-none"
          >
            <circle
              cx="626"
              cy="202"
              r="34"
              fill="#1f2a33"
              stroke={selected === 'microammeter' ? '#38bdf8' : '#475569'}
              strokeWidth="2.2"
            />
            <circle cx="626" cy="202" r="27" fill="#231e15" />
            <text x="626" y="191" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#f2be67">
              µA
            </text>
            <text x="626" y="210" textAnchor="middle" fontSize="12" fontFamily="monospace" fontWeight="700" fill="#ffcf70">
              {solution.photocurrentReadingUa.toFixed(2)}
            </text>
            <text x="626" y="222" textAnchor="middle" fontSize="7" fontFamily="monospace" fill="#cbd5e1">
              CURRENT
            </text>
          </g>

          {/* 7. VARIABLE DC POWER SUPPLY */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect variable DC power supply"
            onClick={() => setSelected('supply')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('supply')}
            className="cursor-pointer focus:outline-none"
          >
            <rect
              x="280"
              y="246"
              width="180"
              height="58"
              rx="8"
              fill="#1f2a33"
              stroke={selected === 'supply' ? '#38bdf8' : '#475569'}
              strokeWidth="2"
            />
            <text x="370" y="264" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="700" fill="#cbd5e1">
              VARIABLE DC SUPPLY (RETARDING / ACCEL)
            </text>
            <text x="370" y="286" textAnchor="middle" fontSize="15" fontFamily="monospace" fontWeight="700" fill={isRetarding ? '#38bdf8' : '#d7f29e'}>
              {solution.appliedVoltageV >= 0 ? '+' : ''}{solution.appliedVoltageV.toFixed(2)} V
            </text>
            <text x="292" y="294" fontSize="12" fontWeight="800" fill={isRetarding ? '#ef4444' : '#38bdf8'}>
              {isRetarding ? '+' : '−'}
            </text>
            <text x="442" y="294" fontSize="12" fontWeight="800" fill={isRetarding ? '#38bdf8' : '#ef4444'}>
              {isRetarding ? '−' : '+'}
            </text>
          </g>

          {/* Status Caption */}
          <text x="390" y="328" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#cbd5e1">
            {!solution.isAboveThreshold
              ? `Below threshold (ν = ${(solution.frequencyHz / 1e14).toFixed(2)}×10¹⁴ ≤ ν₀ = ${(solution.thresholdFrequencyHz / 1e14).toFixed(2)}×10¹⁴ Hz): no photoelectrons emitted`
              : solution.isStopped
                ? `Stopping potential reached (|V| ≥ Vs = ${solution.stoppingPotentialReadingV.toFixed(2)} V): electrons repelled, I = 0.00 µA`
                : `Photoelectrons travel C → A against ${solution.retardingVoltageV.toFixed(2)} V retarding bias · I = ${solution.photocurrentReadingUa.toFixed(2)} µA`}
          </text>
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
