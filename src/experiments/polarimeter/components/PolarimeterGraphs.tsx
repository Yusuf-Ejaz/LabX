import { useState } from 'react'
import type { PolarimeterAnalysisSummary } from '../physics/calculations'
import {
  computeHalfShadeIntensities,
  type PolarimeterSolution,
} from '../physics/polarimeterModel'

interface PolarimeterGraphsProps {
  analysis: PolarimeterAnalysisSummary
  solution: PolarimeterSolution
  compact?: boolean
}

export function PolarimeterGraphs({
  analysis,
  solution,
  compact = false,
}: PolarimeterGraphsProps) {
  const [hovered, setHovered] = useState<{ x: number; y: number; text: string } | null>(null)

  const width = compact ? 500 : 540
  const height = compact ? 275 : 310
  const pad = { top: 26, right: 24, bottom: 48, left: 64 }
  const plotW = width - pad.left - pad.right
  const plotH = height - pad.top - pad.bottom

  // 1. Optical Rotation θ vs Concentration c
  const maxC = 0.30
  const maxAbsTheory = Math.abs(solution.specificRotation * solution.tubeLengthDm * maxC)
  const maxAbsObs =
    analysis.validRows.length > 0
      ? Math.max(...analysis.validRows.map((r) => Math.abs(r.rotationDeg)))
      : 0
  const span = Math.max(20, Math.ceil(Math.max(maxAbsTheory, maxAbsObs) / 10) * 10 + 5)
  const minTheta = solution.specificRotation < 0 ? -span : -5
  const maxTheta = solution.specificRotation < 0 ? 5 : span

  const mapCX = (c: number) => pad.left + (Math.max(0, Math.min(maxC, c)) / maxC) * plotW
  const mapTY = (deg: number) =>
    pad.top + plotH - ((Math.max(minTheta, Math.min(maxTheta, deg)) - minTheta) / (maxTheta - minTheta)) * plotH

  const reg = analysis.regression
  const olsLine = (() => {
    if (!reg) return null
    const m = reg.slopeDegPerConc
    const b = reg.interceptDeg
    const c1 = 0
    const c2 = maxC
    return { x1: mapCX(c1), y1: mapTY(m * c1 + b), x2: mapCX(c2), y2: mapTY(m * c2 + b) }
  })()

  // 2. Half-shade intensity balance around match
  const minOff = -15
  const maxOff = 15
  const mapOffX = (off: number) =>
    pad.left + ((Math.max(minOff, Math.min(maxOff, off)) - minOff) / (maxOff - minOff)) * plotW
  const mapIntY = (val: number) =>
    pad.top + plotH - Math.max(0, Math.min(0.14, val)) / 0.14 * plotH

  const offsets = Array.from({ length: 61 }, (_, i) => minOff + i * 0.5)
  const leftPath = offsets
    .map((o, i) => `${i === 0 ? 'M' : 'L'} ${mapOffX(o).toFixed(1)} ${mapIntY(computeHalfShadeIntensities(o).left).toFixed(1)}`)
    .join(' ')
  const rightPath = offsets
    .map((o, i) => `${i === 0 ? 'M' : 'L'} ${mapOffX(o).toFixed(1)} ${mapIntY(computeHalfShadeIntensities(o).right).toFixed(1)}`)
    .join(' ')

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {/* GRAPH 1: Optical Rotation vs Concentration */}
      <div className="rounded-xl border border-rule bg-panel shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-4 py-2.5">
          <h2 className="text-sm font-bold text-ink">1. Rotation θ (°) vs Concentration c</h2>
          <span className="font-mono text-[10px] text-ink-muted">Slope = S · l</span>
        </div>

        <div className="px-2 py-2 sm:px-3">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-auto w-full"
            role="img"
            aria-label="Graph of optical rotation in degrees versus solution concentration in grams per cubic centimeter."
          >
            {[0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3].map((c) => (
              <g key={`pc-${c}`}>
                <line x1={mapCX(c)} y1={pad.top} x2={mapCX(c)} y2={pad.top + plotH} stroke="#e3eae7" strokeWidth="1" />
                <text x={mapCX(c)} y={pad.top + plotH + 17} textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#4b5c63">
                  {c.toFixed(2)}
                </text>
              </g>
            ))}
            {Array.from({ length: 5 }, (_, i) => minTheta + ((maxTheta - minTheta) * i) / 4).map((deg) => (
              <g key={`pd-${deg.toFixed(1)}`}>
                <line x1={pad.left} y1={mapTY(deg)} x2={pad.left + plotW} y2={mapTY(deg)} stroke="#e3eae7" strokeWidth="1" />
                <text x={pad.left - 8} y={mapTY(deg) + 3.5} textAnchor="end" fontSize="10" fontFamily="monospace" fill="#4b5c63">
                  {deg.toFixed(0)}°
                </text>
              </g>
            ))}
            <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + plotH} stroke="#243647" strokeWidth="1.5" />
            <line x1={pad.left} y1={mapTY(0)} x2={pad.left + plotW} y2={mapTY(0)} stroke="#243647" strokeWidth="1.3" />

            <text x={pad.left + plotW / 2} y={height - 10} textAnchor="middle" fontSize="11" fontWeight="600" fill="#162127">
              Concentration, c (g/cm³)
            </text>
            <text x={16} y={pad.top + plotH / 2} textAnchor="middle" fontSize="11" fontWeight="600" fill="#162127" transform={`rotate(-90, 16, ${pad.top + plotH / 2})`}>
              Rotation, θ (°)
            </text>

            {/* Theory line */}
            <line
              x1={mapCX(0)}
              y1={mapTY(0)}
              x2={mapCX(maxC)}
              y2={mapTY(solution.specificRotation * solution.tubeLengthDm * maxC)}
              stroke="#64748b"
              strokeWidth="1.6"
              strokeDasharray="5 4"
            />
            {olsLine && (
              <line x1={olsLine.x1} y1={olsLine.y1} x2={olsLine.x2} y2={olsLine.y2} stroke="#0f5c52" strokeWidth="2.2" />
            )}

            <circle cx={mapCX(solution.concentrationGPerCm3)} cy={mapTY(solution.rotationExactDeg)} r="5" fill="#dc2626" stroke="#fff" strokeWidth="1.5" />

            {analysis.validRows.map((row) => {
              const cx = mapCX(row.concentrationGPerCm3)
              const cy = mapTY(row.rotationDeg)
              const label = `c=${row.concentrationGPerCm3.toFixed(2)} → θ=${row.rotationDeg.toFixed(1)}°`
              return (
                <circle
                  key={row.id}
                  cx={cx}
                  cy={cy}
                  r="4.2"
                  fill={row.source === 'user' ? '#d97706' : '#0f5c52'}
                  stroke="#fff"
                  strokeWidth="1.2"
                  onMouseEnter={() => setHovered({ x: cx, y: cy, text: label })}
                  onMouseLeave={() => setHovered(null)}
                />
              )
            })}

            {reg && (
              <g transform={`translate(${pad.left + 12}, ${pad.top + 10})`}>
                <rect width="194" height="36" rx="5" fill="#f7f9f8" stroke="#d4dcd8" strokeWidth="1" />
                <text x="10" y="14" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#162127">
                  S = {reg.specificRotation >= 0 ? '+' : ''}{reg.specificRotation.toFixed(2)} ± {reg.uncertainty.toFixed(2)}°
                </text>
                <text x="10" y="28" fontSize="9.3" fontFamily="monospace" fill="#0f5c52">
                  R² = {reg.rSquared.toFixed(5)} · n = {reg.pointCount}
                </text>
              </g>
            )}

            {hovered && (
              <g transform={`translate(${Math.min(width - 178, Math.max(8, hovered.x + 10))}, ${Math.max(8, hovered.y - 26)})`}>
                <rect width="170" height="21" rx="4" fill="#162127" />
                <text x="85" y="14" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#d7f29e">{hovered.text}</text>
              </g>
            )}
          </svg>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule bg-panel-subtle px-4 py-2 font-mono text-[10px] text-ink-muted">
          <span>l = {solution.tubeLengthDm.toFixed(2)} dm</span>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-lab-primary" />Sim</span>
            <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-600" />User</span>
          </div>
        </div>
      </div>

      {/* GRAPH 2: Half-Shade Intensity Balance */}
      <div className="rounded-xl border border-rule bg-panel shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-4 py-2.5">
          <h2 className="text-sm font-bold text-ink">2. Half-Shade Match (I₁, I₂ vs Δφ)</h2>
          <span className="font-mono text-[10px] text-ink-muted">Crossing = equal dark</span>
        </div>

        <div className="px-2 py-2 sm:px-3">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-auto w-full"
            role="img"
            aria-label="Half-shade left and right intensity curves crossing at zero offset for equal-darkness match."
          >
            {[-15, -10, -5, 0, 5, 10, 15].map((off) => (
              <g key={`ho-${off}`}>
                <line x1={mapOffX(off)} y1={pad.top} x2={mapOffX(off)} y2={pad.top + plotH} stroke="#e3eae7" strokeWidth="1" />
                <text x={mapOffX(off)} y={pad.top + plotH + 17} textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#4b5c63">
                  {off > 0 ? `+${off}°` : `${off}°`}
                </text>
              </g>
            ))}
            {[0, 0.035, 0.07, 0.105, 0.14].map((v) => (
              <g key={`hi-${v}`}>
                <line x1={pad.left} y1={mapIntY(v)} x2={pad.left + plotW} y2={mapIntY(v)} stroke="#e3eae7" strokeWidth="1" />
                <text x={pad.left - 8} y={mapIntY(v) + 3.5} textAnchor="end" fontSize="10" fontFamily="monospace" fill="#4b5c63">
                  {(v * 100).toFixed(0)}%
                </text>
              </g>
            ))}
            <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + plotH} stroke="#243647" strokeWidth="1.5" />
            <line x1={pad.left} y1={pad.top + plotH} x2={pad.left + plotW} y2={pad.top + plotH} stroke="#243647" strokeWidth="1.5" />

            <text x={pad.left + plotW / 2} y={height - 10} textAnchor="middle" fontSize="11" fontWeight="600" fill="#162127">
              Analyzer Offset from Match, Δφ (°)
            </text>
            <text x={16} y={pad.top + plotH / 2} textAnchor="middle" fontSize="11" fontWeight="600" fill="#162127" transform={`rotate(-90, 16, ${pad.top + plotH / 2})`}>
              Normalized Intensity
            </text>

            <path d={leftPath} fill="none" stroke="#d97706" strokeWidth="2.1" />
            <path d={rightPath} fill="none" stroke="#0f5c52" strokeWidth="2.1" />

            {/* Live vertical cursor */}
            <line
              x1={mapOffX(solution.matchErrorDeg)}
              y1={pad.top}
              x2={mapOffX(solution.matchErrorDeg)}
              y2={pad.top + plotH}
              stroke="#dc2626"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            <circle cx={mapOffX(solution.matchErrorDeg)} cy={mapIntY(solution.leftHalfIntensity)} r="4" fill="#d97706" stroke="#fff" strokeWidth="1.2" />
            <circle cx={mapOffX(solution.matchErrorDeg)} cy={mapIntY(solution.rightHalfIntensity)} r="4" fill="#0f5c52" stroke="#fff" strokeWidth="1.2" />
          </svg>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule bg-panel-subtle px-4 py-2 font-mono text-[10px] text-ink-muted">
          <span>Match occurs at Δφ = 0° (I₁ = I₂ ≈ 0.27%)</span>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-600" />I₁</span>
            <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-lab-primary" />I₂</span>
          </div>
        </div>
      </div>
    </div>
  )
}
