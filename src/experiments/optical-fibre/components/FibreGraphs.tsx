import { useState } from 'react'
import type { FibreAnalysisSummary } from '../physics/calculations'
import type { FibreOpticsSolution } from '../physics/fibreModel'

export type FibreGraphMode = 'd-vs-l' | 'na-vs-n2'

interface FibreGraphsProps {
  analysis: FibreAnalysisSummary
  solution: FibreOpticsSolution
  compact?: boolean
}

export function FibreGraphs({ analysis, solution, compact = false }: FibreGraphsProps) {
  const [mode, setMode] = useState<FibreGraphMode>('d-vs-l')
  const [showTheory, setShowTheory] = useState(true)
  const [hovered, setHovered] = useState<{ x: number; y: number; text: string } | null>(null)

  const width = compact ? 520 : 680
  const height = compact ? 290 : 365
  const pad = { top: 28, right: 28, bottom: 48, left: 62 }
  const plotW = width - pad.left - pad.right
  const plotH = height - pad.top - pad.bottom

  const renderDvsL = () => {
    const { rows, regression, expectedSlope } = analysis
    const maxL = Math.max(60, ...rows.map((r) => Math.ceil((r.distanceMm + 5) / 10) * 10))
    const maxDData = rows.length > 0 ? Math.max(...rows.map((r) => r.spotDiameterMm)) : 0
    const maxDTheory = expectedSlope * maxL
    const maxD = Math.max(20, Math.ceil(Math.max(maxDData, showTheory ? maxDTheory : 0) / 10) * 10)

    const mapX = (l: number) => pad.left + (Math.max(0, Math.min(maxL, l)) / maxL) * plotW
    const mapY = (d: number) => pad.top + plotH - (Math.max(0, Math.min(maxD, d)) / maxD) * plotH

    const clipLine = (m: number, c: number) => {
      const pts: { x: number; y: number }[] = []
      if (c >= 0 && c <= maxD) pts.push({ x: 0, y: c })
      const yMax = m * maxL + c
      if (yMax >= 0 && yMax <= maxD) pts.push({ x: maxL, y: yMax })
      if (Math.abs(m) > 1e-12) {
        const x0 = -c / m
        if (x0 > 0 && x0 < maxL) pts.push({ x: x0, y: 0 })
        const xMax = (maxD - c) / m
        if (xMax > 0 && xMax < maxL) pts.push({ x: xMax, y: maxD })
      }
      if (pts.length < 2) return null
      pts.sort((a, b) => a.x - b.x)
      return { p1: pts[0], p2: pts[pts.length - 1] }
    }

    const theorySeg = clipLine(expectedSlope, 0)
    const olsSeg = regression ? clipLine(regression.slope, regression.interceptMm) : null
    const xTicks = Array.from({ length: 7 }, (_, i) => (maxL * i) / 6)
    const yTicks = Array.from({ length: 6 }, (_, i) => (maxD * i) / 5)

    return (
      <>
        {xTicks.map((t) => (
          <g key={`x-${t}`}>
            <line x1={mapX(t)} y1={pad.top} x2={mapX(t)} y2={pad.top + plotH} stroke="#e3eae7" strokeWidth="1" />
            <text x={mapX(t)} y={pad.top + plotH + 17} textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#4b5c63">
              {t.toFixed(0)}
            </text>
          </g>
        ))}
        {yTicks.map((t) => (
          <g key={`y-${t}`}>
            <line x1={pad.left} y1={mapY(t)} x2={pad.left + plotW} y2={mapY(t)} stroke="#e3eae7" strokeWidth="1" />
            <text x={pad.left - 8} y={mapY(t) + 3.5} textAnchor="end" fontSize="10" fontFamily="monospace" fill="#4b5c63">
              {t.toFixed(0)}
            </text>
          </g>
        ))}

        <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + plotH} stroke="#243647" strokeWidth="1.5" />
        <line x1={pad.left} y1={pad.top + plotH} x2={pad.left + plotW} y2={pad.top + plotH} stroke="#243647" strokeWidth="1.5" />

        <text x={pad.left + plotW / 2} y={height - 10} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#162127">
          Screen Distance, L (mm)
        </text>
        <text
          x={16}
          y={pad.top + plotH / 2}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="600"
          fill="#162127"
          transform={`rotate(-90, 16, ${pad.top + plotH / 2})`}
        >
          Spot Diameter, D (mm)
        </text>

        {showTheory && theorySeg && (
          <line
            x1={mapX(theorySeg.p1.x)}
            y1={mapY(theorySeg.p1.y)}
            x2={mapX(theorySeg.p2.x)}
            y2={mapY(theorySeg.p2.y)}
            stroke="#64748b"
            strokeWidth="1.6"
            strokeDasharray="6 4"
            opacity="0.85"
          />
        )}

        {olsSeg && (
          <line
            x1={mapX(olsSeg.p1.x)}
            y1={mapY(olsSeg.p1.y)}
            x2={mapX(olsSeg.p2.x)}
            y2={mapY(olsSeg.p2.y)}
            stroke="#dc2626"
            strokeWidth="2.1"
          />
        )}

        {/* Plot simulated (circles) vs user-entered (amber diamonds) distinctly */}
        {rows.map((r) => {
          const cx = mapX(r.distanceMm)
          const cy = mapY(r.spotDiameterMm)
          const isUser = r.source === 'user'
          return isUser ? (
            <polygon
              key={r.id}
              points={`${cx},${cy - 6} ${cx + 6},${cy} ${cx},${cy + 6} ${cx - 6},${cy}`}
              fill="#d97706"
              stroke="#ffffff"
              strokeWidth="1.4"
              className="cursor-pointer"
              onMouseEnter={() =>
                setHovered({
                  x: cx,
                  y: cy,
                  text: `[User] L=${r.distanceMm.toFixed(1)}, D=${r.spotDiameterMm.toFixed(1)} mm`,
                })
              }
              onMouseLeave={() => setHovered(null)}
            />
          ) : (
            <circle
              key={r.id}
              cx={cx}
              cy={cy}
              r="4.5"
              fill="#0f5c52"
              stroke="#ffffff"
              strokeWidth="1.4"
              className="cursor-pointer"
              onMouseEnter={() =>
                setHovered({
                  x: cx,
                  y: cy,
                  text: `[Sim] L=${r.distanceMm.toFixed(1)}, D=${r.spotDiameterMm.toFixed(1)} mm`,
                })
              }
              onMouseLeave={() => setHovered(null)}
            />
          )
        })}

        {rows.length === 0 && (
          <text x={pad.left + plotW / 2} y={pad.top + plotH / 2} textAnchor="middle" fontSize="12" fill="#4b5c63">
            Record simulated points or add user readings to plot D vs L
          </text>
        )}

        {regression && (
          <g transform={`translate(${pad.left + 12}, ${pad.top + 10})`}>
            <rect width="224" height="40" rx="5" fill="#f7f9f8" stroke="#d4dcd8" strokeWidth="1" />
            <text x="10" y="16" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#162127">
              D = {regression.slope.toFixed(3)}·L {regression.interceptMm >= 0 ? '+' : '−'} {Math.abs(regression.interceptMm).toFixed(2)} mm
            </text>
            <text x="10" y="31" fontSize="10" fontFamily="monospace" fill="#0f5c52">
              NA={regression.naFromSlope.toFixed(3)} · θₐ={regression.acceptanceAngleDeg.toFixed(1)}° · R²={regression.rSquared.toFixed(4)}
            </text>
          </g>
        )}
      </>
    )
  }

  const renderNaVsN2 = () => {
    const n1 = solution.coreIndex
    const minN2 = Math.max(1.32, n1 - 0.16)
    const maxN2 = n1 - 0.002
    const maxNa = Math.max(0.65, Math.ceil(Math.sqrt(Math.max(0.01, n1 * n1 - minN2 * minN2)) * 10) / 10)

    const mapX = (n2: number) => pad.left + ((n2 - minN2) / (maxN2 - minN2)) * plotW
    const mapY = (na: number) => pad.top + plotH - (Math.max(0, Math.min(maxNa, na)) / maxNa) * plotH

    const pts: string[] = []
    for (let i = 0; i <= 100; i++) {
      const n2 = minN2 + ((maxN2 - minN2) * i) / 100
      const na = Math.sqrt(Math.max(0, n1 * n1 - n2 * n2))
      pts.push(`${i === 0 ? 'M' : 'L'} ${mapX(n2).toFixed(1)} ${mapY(na).toFixed(1)}`)
    }

    const xTicks = Array.from({ length: 6 }, (_, i) => minN2 + ((maxN2 - minN2) * i) / 5)
    const yTicks = Array.from({ length: 6 }, (_, i) => (maxNa * i) / 5)

    return (
      <>
        {xTicks.map((t) => (
          <g key={`nx-${t}`}>
            <line x1={mapX(t)} y1={pad.top} x2={mapX(t)} y2={pad.top + plotH} stroke="#e3eae7" strokeWidth="1" />
            <text x={mapX(t)} y={pad.top + plotH + 17} textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#4b5c63">
              {t.toFixed(3)}
            </text>
          </g>
        ))}
        {yTicks.map((t) => (
          <g key={`ny-${t}`}>
            <line x1={pad.left} y1={mapY(t)} x2={pad.left + plotW} y2={mapY(t)} stroke="#e3eae7" strokeWidth="1" />
            <text x={pad.left - 8} y={mapY(t) + 3.5} textAnchor="end" fontSize="10" fontFamily="monospace" fill="#4b5c63">
              {t.toFixed(2)}
            </text>
          </g>
        ))}

        <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + plotH} stroke="#243647" strokeWidth="1.5" />
        <line x1={pad.left} y1={pad.top + plotH} x2={pad.left + plotW} y2={pad.top + plotH} stroke="#243647" strokeWidth="1.5" />

        <text x={pad.left + plotW / 2} y={height - 10} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#162127">
          Cladding Refractive Index, n₂ (fixed n₁ = {n1.toFixed(3)})
        </text>
        <text
          x={16}
          y={pad.top + plotH / 2}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="600"
          fill="#162127"
          transform={`rotate(-90, 16, ${pad.top + plotH / 2})`}
        >
          Numerical Aperture, NA
        </text>

        <path d={pts.join(' ')} fill="none" stroke="#0f5c52" strokeWidth="2.4" />

        {/* Live fibre operating point */}
        {solution.claddingIndex >= minN2 && solution.claddingIndex <= maxN2 && (
          <g>
            <line
              x1={mapX(solution.claddingIndex)}
              y1={pad.top + plotH}
              x2={mapX(solution.claddingIndex)}
              y2={mapY(solution.numericalAperture)}
              stroke="#dc2626"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
            <circle
              cx={mapX(solution.claddingIndex)}
              cy={mapY(solution.numericalAperture)}
              r="5.5"
              fill="#dc2626"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            <text
              x={Math.min(pad.left + plotW - 76, mapX(solution.claddingIndex) + 10)}
              y={Math.max(pad.top + 16, mapY(solution.numericalAperture) - 8)}
              textAnchor="start"
              fontSize="10"
              fontFamily="monospace"
              fontWeight="700"
              fill="#dc2626"
            >
              NA = {solution.numericalAperture.toFixed(3)}
            </text>
          </g>
        )}
      </>
    )
  }

  return (
    <div className="rounded-xl border border-rule bg-panel shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-4 py-2.5">
        <h2 className="text-sm font-bold text-ink">
          {mode === 'd-vs-l' ? 'Live Graph: Spot Diameter (D) vs Distance (L)' : 'Theory Curve: NA = √(n₁² − n₂²) vs Cladding Index'}
        </h2>
        <div className="flex gap-1" role="group" aria-label="Optical fibre graph mode">
          <button
            type="button"
            onClick={() => setMode('d-vs-l')}
            aria-pressed={mode === 'd-vs-l'}
            className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
              mode === 'd-vs-l' ? 'bg-lab-primary text-white' : 'bg-panel-subtle text-ink-muted hover:text-ink'
            }`}
          >
            D vs L (OLS)
          </button>
          <button
            type="button"
            onClick={() => setMode('na-vs-n2')}
            aria-pressed={mode === 'na-vs-n2'}
            className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
              mode === 'na-vs-n2' ? 'bg-lab-primary text-white' : 'bg-panel-subtle text-ink-muted hover:text-ink'
            }`}
          >
            NA vs n₂
          </button>
        </div>
      </div>

      <div className="px-2 py-2 sm:px-3">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label={`Optical fibre graph in ${mode} mode`}>
          {mode === 'd-vs-l' ? renderDvsL() : renderNaVsN2()}
          {hovered && (
            <g transform={`translate(${Math.min(width - 210, Math.max(8, hovered.x + 10))}, ${Math.max(8, hovered.y - 28)})`}>
              <rect width="200" height="22" rx="4" fill="#162127" />
              <text x="100" y="14.5" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#d7f29e">
                {hovered.text}
              </text>
            </g>
          )}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule bg-panel-subtle px-4 py-2 text-[11px] text-ink-muted">
        {mode === 'd-vs-l' ? (
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={showTheory}
              onChange={(e) => setShowTheory(e.target.checked)}
              className="accent-slate-600"
            />
            Theory Line (2 tan θₐ · L)
          </label>
        ) : (
          <span className="font-mono text-[10px]">Step-index fibre in air (n₀ = 1.000)</span>
        )}
        <div className="flex items-center gap-3 font-mono text-[10px]">
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full bg-lab-primary" /> Simulated ({analysis.simulatedCount})
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-2 w-2 rotate-45 bg-amber-600" /> User Entered ({analysis.userCount})
          </span>
        </div>
      </div>
    </div>
  )
}
