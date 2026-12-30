import { useMemo, useState } from 'react'
import type { ThermistorAnalysisSummary } from '../physics/calculations'
import {
  generateThermistorCurve,
  type ThermistorSolution,
} from '../physics/thermistorModel'

interface ThermistorGraphsProps {
  analysis: ThermistorAnalysisSummary
  solution: ThermistorSolution
  compact?: boolean
}

export function ThermistorGraphs({
  analysis,
  solution,
  compact = false,
}: ThermistorGraphsProps) {
  const [hoveredR, setHoveredR] = useState<{ x: number; y: number; text: string } | null>(null)
  const [hoveredLn, setHoveredLn] = useState<{ x: number; y: number; text: string } | null>(null)

  const curve = useMemo(
    () => generateThermistorCurve(solution.r0Ohm, solution.betaKelvin, solution.t0Kelvin, 80),
    [solution.r0Ohm, solution.betaKelvin, solution.t0Kelvin],
  )

  const width = compact ? 500 : 540
  const height = compact ? 275 : 310
  const pad = { top: 26, right: 24, bottom: 48, left: 64 }
  const plotW = width - pad.left - pad.right
  const plotH = height - pad.top - pad.bottom

  // 1. R vs T (°C) plot
  const minT = 20
  const maxT = 90
  const maxRData = analysis.validRows.length > 0 ? Math.max(...analysis.validRows.map((r) => r.resistanceOhm)) : 0
  const maxR = Math.max(solution.r0Ohm * 1.1, maxRData * 1.08, 1200)
  const roundedMaxR = Math.ceil(maxR / (maxR > 5000 ? 2000 : 500)) * (maxR > 5000 ? 2000 : 500)

  const mapTX = (t: number) => pad.left + ((Math.max(minT, Math.min(maxT, t)) - minT) / (maxT - minT)) * plotW
  const mapRY = (r: number) => pad.top + plotH - (Math.max(0, Math.min(roundedMaxR, r)) / roundedMaxR) * plotH
  const rCurvePath = curve
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${mapTX(pt.tempC).toFixed(1)} ${mapRY(pt.rOhm).toFixed(1)}`)
    .join(' ')

  // 2. ln(R) vs 1/T (x10^-3 K^-1) linearized plot
  const minInvT = 2.75 // corresponds to ~90 °C (1/363.15 = 2.754e-3)
  const maxInvT = 3.40 // corresponds to ~21 °C (1/294.15 = 3.399e-3)
  const minLnData = analysis.validRows.length > 0 ? Math.min(...analysis.validRows.map((r) => r.lnR ?? 7)) : 7
  const maxLnData = analysis.validRows.length > 0 ? Math.max(...analysis.validRows.map((r) => r.lnR ?? 9)) : 9
  const minLnCurve = curve[curve.length - 1].lnR
  const maxLnCurve = curve[0].lnR
  const minLn = Math.floor(Math.min(minLnData, minLnCurve) * 2 - 0.5) / 2
  const maxLn = Math.ceil(Math.max(maxLnData, maxLnCurve) * 2 + 0.5) / 2

  const mapInvX = (invK: number) => {
    const scaled = invK * 1e3
    return pad.left + ((Math.max(minInvT, Math.min(maxInvT, scaled)) - minInvT) / (maxInvT - minInvT)) * plotW
  }
  const mapLnY = (lnR: number) => pad.top + plotH - ((Math.max(minLn, Math.min(maxLn, lnR)) - minLn) / Math.max(0.5, maxLn - minLn)) * plotH

  const lnTheoryPath = curve
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${mapInvX(pt.invT).toFixed(1)} ${mapLnY(pt.lnR).toFixed(1)}`)
    .join(' ')

  const reg = analysis.regression
  const olsLnLine = (() => {
    if (!reg) return null
    const mScaled = reg.betaKelvin / 1000 // ln(R) per 1e-3 K^-1
    const c = reg.intercept
    const x1 = Math.max(minInvT, (minLn - c) / mScaled)
    const x2 = Math.min(maxInvT, (maxLn - c) / mScaled)
    if (x2 <= x1) return null
    return {
      x1: mapInvX(x1 / 1000),
      y1: mapLnY(mScaled * x1 + c),
      x2: mapInvX(x2 / 1000),
      y2: mapLnY(mScaled * x2 + c),
    }
  })()

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {/* GRAPH 1: R vs T (°C) */}
      <div className="rounded-xl border border-rule bg-panel shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-4 py-2.5">
          <h2 className="text-sm font-bold text-ink">1. Resistance R vs Temperature T (°C)</h2>
          <span className="font-mono text-[10px] text-ink-muted">Nonlinear NTC decay</span>
        </div>

        <div className="px-2 py-2 sm:px-3">
          <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="Graph of NTC thermistor resistance in ohms against temperature in degrees Celsius.">
            {[20, 35, 50, 65, 80, 90].map((t) => (
              <g key={`rt-${t}`}>
                <line x1={mapTX(t)} y1={pad.top} x2={mapTX(t)} y2={pad.top + plotH} stroke="#e3eae7" strokeWidth="1" />
                <text x={mapTX(t)} y={pad.top + plotH + 17} textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#4b5c63">{t}</text>
              </g>
            ))}
            {Array.from({ length: 5 }, (_, i) => (roundedMaxR * i) / 4).map((r) => (
              <g key={`ry-${r}`}>
                <line x1={pad.left} y1={mapRY(r)} x2={pad.left + plotW} y2={mapRY(r)} stroke="#e3eae7" strokeWidth="1" />
                <text x={pad.left - 8} y={mapRY(r) + 3.5} textAnchor="end" fontSize="10" fontFamily="monospace" fill="#4b5c63">
                  {r >= 1000 ? `${(r / 1000).toFixed(1)}k` : r.toFixed(0)}
                </text>
              </g>
            ))}
            <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + plotH} stroke="#243647" strokeWidth="1.5" />
            <line x1={pad.left} y1={pad.top + plotH} x2={pad.left + plotW} y2={pad.top + plotH} stroke="#243647" strokeWidth="1.5" />

            <text x={pad.left + plotW / 2} y={height - 10} textAnchor="middle" fontSize="11" fontWeight="600" fill="#162127">Temperature, T (°C)</text>
            <text x={16} y={pad.top + plotH / 2} textAnchor="middle" fontSize="11" fontWeight="600" fill="#162127" transform={`rotate(-90, 16, ${pad.top + plotH / 2})`}>Resistance, R (Ω)</text>

            {/* Theoretical Curve */}
            <path d={rCurvePath} fill="none" stroke="#0f5c52" strokeWidth="2.1" strokeDasharray="5 3" opacity="0.82" />

            {/* Live Marker */}
            <circle cx={mapTX(solution.temperatureC)} cy={mapRY(solution.resistanceExactOhm)} r="5.5" fill="#dc2626" stroke="#fff" strokeWidth="1.5" />

            {/* Recorded Observations */}
            {analysis.validRows.map((row) => {
              const cx = mapTX(row.temperatureC)
              const cy = mapRY(row.resistanceOhm)
              const label = `[${row.phase}] ${row.temperatureC.toFixed(1)}°C → ${row.resistanceOhm.toFixed(0)} Ω`
              if (row.source === 'user') {
                return (
                  <polygon
                    key={row.id}
                    points={`${cx},${cy - 5.5} ${cx + 5.5},${cy} ${cx},${cy + 5.5} ${cx - 5.5},${cy}`}
                    fill="#d97706"
                    stroke="#fff"
                    strokeWidth="1.2"
                    onMouseEnter={() => setHoveredR({ x: cx, y: cy, text: label })}
                    onMouseLeave={() => setHoveredR(null)}
                  />
                )
              }
              return row.phase === 'cooling' ? (
                <rect
                  key={row.id}
                  x={cx - 4}
                  y={cy - 4}
                  width="8"
                  height="8"
                  fill="#0284c7"
                  stroke="#fff"
                  strokeWidth="1.2"
                  onMouseEnter={() => setHoveredR({ x: cx, y: cy, text: label })}
                  onMouseLeave={() => setHoveredR(null)}
                />
              ) : (
                <circle
                  key={row.id}
                  cx={cx}
                  cy={cy}
                  r="4.2"
                  fill="#ea580c"
                  stroke="#fff"
                  strokeWidth="1.2"
                  onMouseEnter={() => setHoveredR({ x: cx, y: cy, text: label })}
                  onMouseLeave={() => setHoveredR(null)}
                />
              )
            })}

            {hoveredR && (
              <g transform={`translate(${Math.min(width - 196, Math.max(8, hoveredR.x + 10))}, ${Math.max(8, hoveredR.y - 26)})`}>
                <rect width="188" height="21" rx="4" fill="#162127" />
                <text x="94" y="14" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#d7f29e">{hoveredR.text}</text>
              </g>
            )}
          </svg>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule bg-panel-subtle px-4 py-2 text-[10px] font-mono text-ink-muted">
          <span>Model: R₀={solution.r0Ohm}Ω, β={solution.betaKelvin}K</span>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-orange-600" />Heat</span>
            <span className="inline-flex items-center gap-1"><span className="h-2 w-2 bg-sky-600" />Cool</span>
            <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rotate-45 bg-amber-600" />User</span>
          </div>
        </div>
      </div>

      {/* GRAPH 2: ln(R) vs 1/T (K^-1) */}
      <div className="rounded-xl border border-rule bg-panel shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-4 py-2.5">
          <h2 className="text-sm font-bold text-ink">2. Linearized Plot: ln(R) vs 1/T (K⁻¹)</h2>
          <span className="font-mono text-[10px] text-ink-muted">Slope = β (K)</span>
        </div>

        <div className="px-2 py-2 sm:px-3">
          <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="Linearized graph of natural log of resistance ln(R) against inverse absolute temperature 1/T in inverse kelvin.">
            {[2.8, 2.95, 3.1, 3.25, 3.4].map((x) => (
              <g key={`ix-${x}`}>
                <line x1={mapInvX(x / 1000)} y1={pad.top} x2={mapInvX(x / 1000)} y2={pad.top + plotH} stroke="#e3eae7" strokeWidth="1" />
                <text x={mapInvX(x / 1000)} y={pad.top + plotH + 17} textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#4b5c63">{x.toFixed(2)}</text>
              </g>
            ))}
            {Array.from({ length: 5 }, (_, i) => minLn + ((maxLn - minLn) * i) / 4).map((y) => (
              <g key={`ly-${y.toFixed(2)}`}>
                <line x1={pad.left} y1={mapLnY(y)} x2={pad.left + plotW} y2={mapLnY(y)} stroke="#e3eae7" strokeWidth="1" />
                <text x={pad.left - 8} y={mapLnY(y) + 3.5} textAnchor="end" fontSize="10" fontFamily="monospace" fill="#4b5c63">{y.toFixed(2)}</text>
              </g>
            ))}
            <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + plotH} stroke="#243647" strokeWidth="1.5" />
            <line x1={pad.left} y1={pad.top + plotH} x2={pad.left + plotW} y2={pad.top + plotH} stroke="#243647" strokeWidth="1.5" />

            <text x={pad.left + plotW / 2} y={height - 10} textAnchor="middle" fontSize="11" fontWeight="600" fill="#162127">1 / T (×10⁻³ K⁻¹)</text>
            <text x={16} y={pad.top + plotH / 2} textAnchor="middle" fontSize="11" fontWeight="600" fill="#162127" transform={`rotate(-90, 16, ${pad.top + plotH / 2})`}>ln(R in Ω)</text>

            <path d={lnTheoryPath} fill="none" stroke="#64748b" strokeWidth="1.5" strokeDasharray="5 4" opacity="0.7" />
            {olsLnLine && (
              <line x1={olsLnLine.x1} y1={olsLnLine.y1} x2={olsLnLine.x2} y2={olsLnLine.y2} stroke="#0f5c52" strokeWidth="2.2" />
            )}

            <circle cx={mapInvX(solution.invTempK)} cy={mapLnY(solution.lnResistance)} r="5" fill="#dc2626" stroke="#fff" strokeWidth="1.5" />

            {analysis.validRows.map((row) => {
              const cx = mapInvX(row.invTempK)
              const cy = mapLnY(row.lnR ?? 0)
              return (
                <circle
                  key={row.id}
                  cx={cx}
                  cy={cy}
                  r="4"
                  fill={row.source === 'user' ? '#d97706' : row.phase === 'cooling' ? '#0284c7' : '#ea580c'}
                  stroke="#fff"
                  strokeWidth="1.2"
                  onMouseEnter={() =>
                    setHoveredLn({
                      x: cx,
                      y: cy,
                      text: `1/T=${(row.invTempK * 1000).toFixed(2)}e-3, lnR=${row.lnR?.toFixed(3)}`,
                    })
                  }
                  onMouseLeave={() => setHoveredLn(null)}
                />
              )
            })}

            {reg && (
              <g transform={`translate(${pad.left + 12}, ${pad.top + 10})`}>
                <rect width="194" height="38" rx="5" fill="#f7f9f8" stroke="#d4dcd8" strokeWidth="1" />
                <text x="10" y="15" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#162127">
                  β = {reg.betaKelvin.toFixed(1)} ± {reg.combinedBetaUncertaintyK.toFixed(1)} K
                </text>
                <text x="10" y="29" fontSize="9.5" fontFamily="monospace" fill="#0f5c52">
                  R₀ = {reg.extractedR0Ohm.toFixed(0)} Ω · R² = {reg.rSquared.toFixed(5)}
                </text>
              </g>
            )}

            {hoveredLn && (
              <g transform={`translate(${Math.min(width - 210, Math.max(8, hoveredLn.x + 10))}, ${Math.max(8, hoveredLn.y - 26)})`}>
                <rect width="202" height="21" rx="4" fill="#162127" />
                <text x="101" y="14" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#d7f29e">{hoveredLn.text}</text>
              </g>
            )}
          </svg>
        </div>

        <div className="border-t border-rule bg-panel-subtle px-4 py-2 text-[10px] font-mono text-ink-muted">
          ln(R) = ln(R₀) + β(1/T − 1/T₀) · Linear slope directly yields β (K)
        </div>
      </div>
    </div>
  )
}
