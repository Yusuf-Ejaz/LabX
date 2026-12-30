import { useState } from 'react'
import type { GratingAnalysisSummary } from '../physics/calculations'
import type { GratingOpticsSolution } from '../physics/gratingModel'

interface SinThetaGraphProps {
  analysis: GratingAnalysisSummary
  solution: GratingOpticsSolution
  compact?: boolean
}

export function SinThetaGraph({
  analysis,
  solution,
  compact = false,
}: SinThetaGraphProps) {
  const [showTheory, setShowTheory] = useState(true)
  const [hovered, setHovered] = useState<{ x: number; y: number; text: string } | null>(null)

  const width = compact ? 520 : 680
  const height = compact ? 290 : 365
  const pad = { top: 28, right: 28, bottom: 48, left: 62 }
  const plotW = width - pad.left - pad.right
  const plotH = height - pad.top - pad.bottom

  const plotRows = analysis.rows.filter(
    (r) =>
      (r.status === 'valid' || r.status === 'zero-order') &&
      Math.abs(r.linesPerInch - solution.linesPerInch) < 1,
  )

  const maxOrderData = plotRows.length > 0 ? Math.max(...plotRows.map((r) => r.order)) : 0
  const maxN = Math.max(3, solution.maxOrder, maxOrderData)
  const maxY = 1.0

  const mapX = (n: number) => pad.left + (Math.max(0, Math.min(maxN, n)) / maxN) * plotW
  const mapY = (s: number) => pad.top + plotH - (Math.max(0, Math.min(maxY, s)) / maxY) * plotH

  const clipLine = (m: number, c: number) => {
    const pts: { x: number; y: number }[] = []
    if (c >= 0 && c <= maxY) pts.push({ x: 0, y: c })
    const yEnd = m * maxN + c
    if (yEnd >= 0 && yEnd <= maxY) pts.push({ x: maxN, y: yEnd })
    if (Math.abs(m) > 1e-12) {
      const x0 = -c / m
      if (x0 > 0 && x0 < maxN) pts.push({ x: x0, y: 0 })
      const xTop = (maxY - c) / m
      if (xTop > 0 && xTop < maxN) pts.push({ x: xTop, y: maxY })
    }
    if (pts.length < 2) return null
    pts.sort((a, b) => a.x - b.x)
    return { p1: pts[0], p2: pts[pts.length - 1] }
  }

  const theorySeg = clipLine(analysis.expectedSlope, 0)
  const olsSeg = analysis.regression
    ? clipLine(analysis.regression.slope, analysis.regression.intercept)
    : null

  const xTicks = Array.from({ length: maxN + 1 }, (_, i) => i)
  const yTicks = [0, 0.2, 0.4, 0.6, 0.8, 1.0]

  return (
    <div className="rounded-xl border border-rule bg-panel shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-4 py-2.5">
        <h2 className="text-sm font-bold text-ink">
          Live Graph: sinθ vs Diffraction Order (n)
        </h2>
        <span className="font-mono text-[11px] font-medium text-ink-muted">
          Slope m = λ / g · g = {(solution.gratingElementCm * 1e4).toFixed(3)} µm
        </span>
      </div>

      <div className="px-2 py-2 sm:px-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full"
          role="img"
          aria-label="Graph of sine of diffraction angle sin theta against diffraction order n."
        >
          {/* Grid */}
          {xTicks.map((t) => (
            <g key={`gx-${t}`}>
              <line x1={mapX(t)} y1={pad.top} x2={mapX(t)} y2={pad.top + plotH} stroke="#e3eae7" strokeWidth="1" />
              <text x={mapX(t)} y={pad.top + plotH + 17} textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#4b5c63">
                {t}
              </text>
            </g>
          ))}
          {yTicks.map((t) => (
            <g key={`gy-${t}`}>
              <line x1={pad.left} y1={mapY(t)} x2={pad.left + plotW} y2={mapY(t)} stroke="#e3eae7" strokeWidth="1" />
              <text x={pad.left - 8} y={mapY(t) + 3.5} textAnchor="end" fontSize="10" fontFamily="monospace" fill="#4b5c63">
                {t.toFixed(1)}
              </text>
            </g>
          ))}

          {/* Physical limit sin(theta) = 1 */}
          <line x1={pad.left} y1={mapY(1)} x2={pad.left + plotW} y2={mapY(1)} stroke="#f59e0b" strokeWidth="1" strokeDasharray="4 4" />
          <text x={pad.left + plotW - 4} y={mapY(1) - 5} textAnchor="end" fontSize="9.5" fontFamily="monospace" fill="#b45309">
            sinθ = 1 (physical limit)
          </text>

          {/* Axes */}
          <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + plotH} stroke="#243647" strokeWidth="1.5" />
          <line x1={pad.left} y1={pad.top + plotH} x2={pad.left + plotW} y2={pad.top + plotH} stroke="#243647" strokeWidth="1.5" />

          <text x={pad.left + plotW / 2} y={height - 10} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#162127">
            Diffraction Order, n (dimensionless)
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
            sinθ (dimensionless)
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

          {plotRows.map((r) => {
            const cx = mapX(r.order)
            const cy = mapY(r.sinTheta)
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
                    text: `[User] n=${r.order}: sinθ=${r.sinTheta.toFixed(4)}`,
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
                    text: `[Sim] n=${r.order}: sinθ=${r.sinTheta.toFixed(4)}`,
                  })
                }
                onMouseLeave={() => setHovered(null)}
              />
            )
          })}

          {plotRows.length === 0 && (
            <text x={pad.left + plotW / 2} y={pad.top + plotH / 2} textAnchor="middle" fontSize="12" fill="#4b5c63">
              Record diffraction orders for this grating to plot sinθ vs n
            </text>
          )}

          {analysis.regression && (
            <g transform={`translate(${pad.left + 12}, ${pad.top + 10})`}>
              <rect width="218" height="40" rx="5" fill="#f7f9f8" stroke="#d4dcd8" strokeWidth="1" />
              <text x="10" y="16" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#162127">
                sinθ = {analysis.regression.slope.toFixed(4)}·n {analysis.regression.intercept >= 0 ? '+' : '−'} {Math.abs(analysis.regression.intercept).toFixed(4)}
              </text>
              <text x="10" y="31" fontSize="10" fontFamily="monospace" fill="#0f5c52">
                λ = {analysis.regression.wavelengthNm.toFixed(1)} nm · R² = {analysis.regression.rSquared.toFixed(5)}
              </text>
            </g>
          )}

          {hovered && (
            <g transform={`translate(${Math.min(width - 190, Math.max(8, hovered.x + 10))}, ${Math.max(8, hovered.y - 28)})`}>
              <rect width="182" height="22" rx="4" fill="#162127" />
              <text x="91" y="14.5" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#d7f29e">
                {hovered.text}
              </text>
            </g>
          )}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule bg-panel-subtle px-4 py-2 text-[11px] text-ink-muted">
        <label className="inline-flex cursor-pointer items-center gap-1.5">
          <input
            type="checkbox"
            checked={showTheory}
            onChange={(e) => setShowTheory(e.target.checked)}
            className="accent-slate-600"
          />
          Theory Line ((λ/g)·n)
        </label>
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
