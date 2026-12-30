import { useState } from 'react'
import type { RingsAnalysisSummary } from '../physics/calculations'
import { wavelengthToCssColor } from '../physics/ringsModel'

interface DiameterSquaredGraphProps {
  analysis: RingsAnalysisSummary
  wavelengthNm: number
  nominalRadiusCm: number
  compact?: boolean
}

export function DiameterSquaredGraph({
  analysis,
  wavelengthNm,
  nominalRadiusCm,
  compact = false,
}: DiameterSquaredGraphProps) {
  const [showTheory, setShowTheory] = useState(true)
  const [showErrorBars, setShowErrorBars] = useState(true)
  const [hovered, setHovered] = useState<{ x: number; y: number; text: string } | null>(null)

  const width = compact ? 520 : 680
  const height = compact ? 290 : 370
  const pad = { top: 28, right: 28, bottom: 48, left: 62 }
  const plotW = width - pad.left - pad.right
  const plotH = height - pad.top - pad.bottom

  const { rows, regression, expectedSlopeMm2PerRing } = analysis

  const maxOrderData = rows.length > 0 ? Math.max(...rows.map((r) => r.order)) : 16
  const maxN = Math.max(12, Math.ceil((maxOrderData + 2) / 4) * 4)

  const maxYData = rows.length > 0 ? Math.max(...rows.map((r) => r.diameterSqMm2 + r.diameterSqUncertaintyMm2)) : 0
  const maxYTheory = expectedSlopeMm2PerRing * maxN
  const rawMaxY = Math.max(maxYData, showTheory ? maxYTheory : 0, 10)
  const maxY = Math.ceil(rawMaxY / 5) * 5

  const mapX = (n: number) => pad.left + (Math.max(0, Math.min(maxN, n)) / maxN) * plotW
  const mapY = (d2: number) => pad.top + plotH - (Math.max(0, Math.min(maxY, d2)) / maxY) * plotH

  const xTicks = Array.from({ length: 5 }, (_, i) => (maxN * i) / 4)
  const yTicks = Array.from({ length: 6 }, (_, i) => (maxY * i) / 5)

  const lineColor = wavelengthToCssColor(wavelengthNm)

  // Compute exact line-box intersection for OLS line so endpoints never distort slope
  const computeClippedSegment = (m: number, c: number) => {
    const candidates: { x: number; y: number }[] = []
    const yAt0 = c
    if (yAt0 >= 0 && yAt0 <= maxY) candidates.push({ x: 0, y: yAt0 })
    const yAtMax = m * maxN + c
    if (yAtMax >= 0 && yAtMax <= maxY) candidates.push({ x: maxN, y: yAtMax })
    if (Math.abs(m) > 1e-12) {
      const xAt0 = -c / m
      if (xAt0 > 0 && xAt0 < maxN) candidates.push({ x: xAt0, y: 0 })
      const xAtMax = (maxY - c) / m
      if (xAtMax > 0 && xAtMax < maxN) candidates.push({ x: xAtMax, y: maxY })
    }
    if (candidates.length < 2) return null
    candidates.sort((a, b) => a.x - b.x)
    return { p1: candidates[0], p2: candidates[candidates.length - 1] }
  }

  const theorySeg = computeClippedSegment(expectedSlopeMm2PerRing, 0)
  const olsSeg = regression
    ? computeClippedSegment(regression.slopeMm2PerRing, regression.interceptMm2)
    : null

  return (
    <div className="rounded-xl border border-rule bg-panel shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-4 py-2.5">
        <h2 className="text-sm font-bold text-ink">
          Live Graph: Dₙ² vs Dark Ring Order (n)
        </h2>
        <span className="font-mono text-[11px] font-medium text-ink-muted">
          Slope m = 4λR · λ = {wavelengthNm.toFixed(1)} nm
        </span>
      </div>

      <div className="px-2 py-2 sm:px-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full"
          role="img"
          aria-label={`Plot of squared dark ring diameter D_n squared in mm squared against ring number n for nominal R = ${nominalRadiusCm} cm.`}
        >
          {/* Grid */}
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

          {/* Axes */}
          <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + plotH} stroke="#243647" strokeWidth="1.5" />
          <line x1={pad.left} y1={pad.top + plotH} x2={pad.left + plotW} y2={pad.top + plotH} stroke="#243647" strokeWidth="1.5" />

          <text x={pad.left + plotW / 2} y={height - 10} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#162127">
            Dark Ring Order, n (dimensionless)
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
            Dₙ² (mm²)
          </text>

          {/* Theoretical D_n^2 = 4 n lambda R reference line */}
          {showTheory && theorySeg && (
            <line
              x1={mapX(theorySeg.p1.x)}
              y1={mapY(theorySeg.p1.y)}
              x2={mapX(theorySeg.p2.x)}
              y2={mapY(theorySeg.p2.y)}
              stroke="#64748b"
              strokeWidth="1.6"
              strokeDasharray="6 4"
              opacity="0.8"
            />
          )}

          {/* OLS Best-Fit Line */}
          {olsSeg && (
            <line
              x1={mapX(olsSeg.p1.x)}
              y1={mapY(olsSeg.p1.y)}
              x2={mapX(olsSeg.p2.x)}
              y2={mapY(olsSeg.p2.y)}
              stroke="#c23b2b"
              strokeWidth="2.1"
            />
          )}

          {/* Data Points & Error Bars */}
          {rows.map((r) => {
            const cx = mapX(r.order)
            const cy = mapY(r.diameterSqMm2)
            const yTop = mapY(r.diameterSqMm2 + r.diameterSqUncertaintyMm2)
            const yBot = mapY(r.diameterSqMm2 - r.diameterSqUncertaintyMm2)
            return (
              <g key={r.id}>
                {showErrorBars && (
                  <g stroke="#0f5c52" strokeWidth="1.2" opacity="0.7">
                    <line x1={cx} y1={yTop} x2={cx} y2={yBot} />
                    <line x1={cx - 4} y1={yTop} x2={cx + 4} y2={yTop} />
                    <line x1={cx - 4} y1={yBot} x2={cx + 4} y2={yBot} />
                  </g>
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r="4.5"
                  fill="#0f5c52"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                  className="cursor-pointer"
                  onMouseEnter={() =>
                    setHovered({
                      x: cx,
                      y: cy,
                      text: `n=${r.order}: Dₙ²=${r.diameterSqMm2.toFixed(2)} ± ${r.diameterSqUncertaintyMm2.toFixed(2)} mm²`,
                    })
                  }
                  onMouseLeave={() => setHovered(null)}
                />
              </g>
            )
          })}

          {rows.length === 0 && (
            <text x={pad.left + plotW / 2} y={pad.top + plotH / 2} textAnchor="middle" fontSize="12" fill="#4b5c63">
              Record at least 2 dark ring diameters to plot the OLS fit
            </text>
          )}

          {regression && (
            <g transform={`translate(${pad.left + 12}, ${pad.top + 10})`}>
              <rect width="208" height="40" rx="5" fill="#f7f9f8" stroke="#d4dcd8" strokeWidth="1" />
              <text x="10" y="16" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#162127">
                Dₙ² = {regression.slopeMm2PerRing.toFixed(3)}·n {regression.interceptMm2 >= 0 ? '+' : '−'} {Math.abs(regression.interceptMm2).toFixed(3)}
              </text>
              <text x="10" y="31" fontSize="10" fontFamily="monospace" fill="#0f5c52">
                R = {regression.radiusCm.toFixed(2)} ± {regression.combinedUncertaintyCm.toFixed(2)} cm · R²={regression.rSquared.toFixed(5)}
              </text>
            </g>
          )}

          {hovered && (
            <g transform={`translate(${Math.min(width - 210, Math.max(8, hovered.x + 10))}, ${Math.max(8, hovered.y - 28)})`}>
              <rect width="202" height="22" rx="4" fill="#162127" />
              <text x="101" y="14.5" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill={lineColor === 'rgb(0, 0, 255)' ? '#93c5fd' : '#d7f29e'}>
                {hovered.text}
              </text>
            </g>
          )}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule bg-panel-subtle px-4 py-2 text-[11px] text-ink-muted">
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={showTheory}
              onChange={(e) => setShowTheory(e.target.checked)}
              className="accent-slate-600"
            />
            Theory (4λR·n)
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={showErrorBars}
              onChange={(e) => setShowErrorBars(e.target.checked)}
              className="accent-lab-primary"
            />
            ±δ(Dₙ²) Error Bars
          </label>
        </div>
        <div className="flex items-center gap-3 font-mono text-[10px]">
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-0.5 w-3 bg-lead-pos" /> OLS Fit
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full bg-lab-primary" /> Observed ({rows.length})
          </span>
        </div>
      </div>
    </div>
  )
}
