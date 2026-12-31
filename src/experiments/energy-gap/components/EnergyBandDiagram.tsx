import type { EnergyGapSolution } from '../physics/energyGapModel'

interface EnergyBandDiagramProps {
  solution: EnergyGapSolution
  materialLabel: string
}

export function EnergyBandDiagram({ solution, materialLabel }: EnergyBandDiagramProps) {
  // Visual carrier count grows monotonically with relative carrier density (deterministic, no randomness)
  const tempFrac = Math.max(0, Math.min(1, (solution.temperatureC - 30) / 90))
  const carrierCount = Math.min(9, Math.max(2, Math.round(2 + tempFrac * 7)))

  const gapHeight = Math.round(58 + Math.min(1.5, Math.max(0.3, solution.energyGapEv)) * 34)
  const cbBottom = 94
  const vbTop = cbBottom + gapHeight
  const fermiY = cbBottom + gapHeight / 2
  const svgHeight = vbTop + 68

  const xPositions = Array.from(
    { length: carrierCount },
    (_, i) => 96 + ((i + 0.5) / carrierCount) * 320,
  )

  return (
    <div className="rounded-xl border border-rule bg-panel p-4 shadow-xs">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-ink">
          Intrinsic Semiconductor Energy-Band Diagram ({materialLabel})
        </h3>
        <span className="rounded bg-lab-primary-soft px-2 py-0.5 font-mono text-[11px] font-bold text-lab-primary">
          T = {solution.temperatureK.toFixed(1)} K · Eg = {solution.energyGapEv.toFixed(2)} eV
        </span>
      </div>

      <svg
        viewBox={`0 0 560 ${svgHeight}`}
        className="mx-auto h-auto w-full max-w-2xl select-none"
        role="img"
        aria-label={`Energy band diagram for ${materialLabel} showing valence band, forbidden energy gap of ${solution.energyGapEv.toFixed(2)} electronvolts, Fermi level at mid-gap, and conduction band with ${carrierCount} thermally excited electron-hole pairs at ${solution.temperatureK.toFixed(1)} kelvin.`}
      >
        {/* Energy axis */}
        <line x1="48" y1={svgHeight - 16} x2="48" y2="20" stroke="#243647" strokeWidth="2" />
        <polygon points="43,24 48,14 53,24" fill="#243647" />
        <text
          x="22"
          y={svgHeight / 2}
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill="#162127"
          transform={`rotate(-90, 22, ${svgHeight / 2})`}
        >
          Electron Energy (E)
        </text>

        {/* Conduction Band */}
        <rect x="76" y="34" width="360" height={cbBottom - 34} rx="6" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="1.6" />
        <text x="88" y="54" fontSize="11" fontWeight="700" fill="#1e3a8a">
          Conduction Band (CB)
        </text>
        <text x="446" y={cbBottom + 4} fontSize="10" fontFamily="monospace" fontWeight="700" fill="#1e3a8a">
          Ec
        </text>

        {/* Forbidden Energy Gap */}
        <rect x="76" y={cbBottom} width="360" height={gapHeight} fill="#f8fafc" />
        {/* Fermi Level */}
        <line x1="76" y1={fermiY} x2="436" y2={fermiY} stroke="#64748b" strokeWidth="1.4" strokeDasharray="6 4" />
        <text x="446" y={fermiY + 4} fontSize="10" fontFamily="monospace" fontWeight="700" fill="#475569">
          EF (mid-gap)
        </text>

        {/* Eg double arrow */}
        <line x1="510" y1={cbBottom + 6} x2="510" y2={vbTop - 6} stroke="#c23b2b" strokeWidth="1.8" />
        <polygon points={`506,${cbBottom + 10} 510,${cbBottom + 2} 514,${cbBottom + 10}`} fill="#c23b2b" />
        <polygon points={`506,${vbTop - 10} 510,${vbTop - 2} 514,${vbTop - 10}`} fill="#c23b2b" />
        <text x="518" y={fermiY - 2} fontSize="10.5" fontFamily="monospace" fontWeight="700" fill="#c23b2b">
          Eg
        </text>
        <text x="518" y={fermiY + 12} fontSize="9.5" fontFamily="monospace" fill="#162127">
          {solution.energyGapEv.toFixed(2)} eV
        </text>

        {/* Valence Band */}
        <rect x="76" y={vbTop} width="360" height="52" rx="6" fill="#e6f2ef" stroke="#0f5c52" strokeWidth="1.6" />
        <text x="88" y={vbTop + 42} fontSize="11" fontWeight="700" fill="#0f5c52">
          Valence Band (VB)
        </text>
        <text x="446" y={vbTop + 4} fontSize="10" fontFamily="monospace" fontWeight="700" fill="#0f5c52">
          Ev
        </text>

        {/* Thermally excited electron-hole pairs */}
        {xPositions.map((cx, i) => (
          <g key={`pair-${i}`}>
            {/* Excitation arrow */}
            <line
              x1={cx}
              y1={vbTop + 6}
              x2={cx}
              y2={cbBottom - 8}
              stroke="#ea580c"
              strokeWidth="1.2"
              strokeDasharray="3 3"
              opacity="0.7"
            />
            <polygon points={`${cx - 3.5},${cbBottom - 6} ${cx},${cbBottom - 13} ${cx + 3.5},${cbBottom - 6}`} fill="#ea580c" />
            {/* Free electron in CB */}
            <circle cx={cx} cy={cbBottom - 20} r="6.5" fill="#1d4ed8" stroke="#fff" strokeWidth="1.2" />
            <text x={cx} y={cbBottom - 17} textAnchor="middle" fontSize="9" fontWeight="700" fill="#fff">
              −
            </text>
            {/* Hole in VB */}
            <circle cx={cx} cy={vbTop + 18} r="6.5" fill="#ffffff" stroke="#0f5c52" strokeWidth="2" />
            <text x={cx} y={vbTop + 21} textAnchor="middle" fontSize="9" fontWeight="700" fill="#0f5c52">
              +
            </text>
          </g>
        ))}
      </svg>

      <p className="mt-1 text-center text-xs text-ink-muted">
        Relative conductivity index vs 300 K:{' '}
        <strong className="font-mono text-lab-primary">
          {solution.relativeConductivity.toFixed(2)}×
        </strong>{' '}
        — higher temperature excites more electron–hole pairs across <span className="font-mono">Eg</span>, lowering resistance.
      </p>
    </div>
  )
}
