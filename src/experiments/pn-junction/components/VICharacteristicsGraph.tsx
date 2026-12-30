import { useMemo, useState } from 'react'
import {
  generateTheoreticalCurve,
  type DiodeCircuitSolution,
  type ObservationPoint,
} from '../physics/diodeModel'
import type { DiodeAnalysisSummary } from '../physics/calculations'
import type { BiasMode, DiodeParameters } from '../physics/diodePresets'

export type GraphViewMode = 'forward' | 'reverse' | 'combined' | 'semilog'

interface VICharacteristicsGraphProps {
  diode: DiodeParameters
  solution: DiodeCircuitSolution
  observations: ObservationPoint[]
  analysis: DiodeAnalysisSummary
  activeBias: BiasMode
  compact?: boolean
  defaultMode?: GraphViewMode
}

interface PlotPoint {
  x: number
  y: number
  label: string
}

export function VICharacteristicsGraph({
  diode,
  solution,
  observations,
  analysis,
  activeBias,
  compact = false,
  defaultMode,
}: VICharacteristicsGraphProps) {
  const [viewMode, setViewMode] = useState<GraphViewMode>(defaultMode ?? activeBias)
  const [showTheory, setShowTheory] = useState(true)
  const [showTangent, setShowTangent] = useState(true)
  const [hovered, setHovered] = useState<PlotPoint | null>(null)

  const diodeObs = useMemo(
    () => observations.filter((o) => o.diodeId === diode.id),
    [observations, diode.id],
  )
  const fwdObs = useMemo(
    () => diodeObs.filter((o) => o.bias === 'forward').sort((a, b) => a.diodeVoltageExactV - b.diodeVoltageExactV),
    [diodeObs],
  )
  const revObs = useMemo(
    () => diodeObs.filter((o) => o.bias === 'reverse').sort((a, b) => a.diodeVoltageExactV - b.diodeVoltageExactV),
    [diodeObs],
  )

  const width = compact ? 520 : 680
  const height = compact ? 300 : 370
  const pad = { top: 28, right: 26, bottom: 48, left: 60 }
  const plotW = width - pad.left - pad.right
  const plotH = height - pad.top - pad.bottom

  // View ranges
  const fwdMaxV = diode.id === 'silicon' ? 0.9 : 0.45
  const maxObsFwdMa = fwdObs.length > 0 ? Math.max(...fwdObs.map((p) => p.currentExactA * 1e3)) : 0
  const liveFwdMa = solution.bias === 'forward' ? solution.currentMaExact : 0
  const fwdMaxMa = Math.max(15, Math.ceil(Math.max(maxObsFwdMa, liveFwdMa, 12) / 5) * 5)

  const revMaxV = 25
  const maxObsRevUa = revObs.length > 0 ? Math.max(...revObs.map((p) => Math.abs(p.currentExactA * 1e6))) : 0
  const liveRevUa = solution.bias === 'reverse' ? Math.abs(solution.currentUaExact) : 0
  const revMaxUa = Math.max(
    diode.id === 'silicon' ? 2 : 15,
    Math.ceil(Math.max(maxObsRevUa, liveRevUa) * 1.25),
  )

  const theoryFwd = useMemo(
    () => generateTheoreticalCurve(diode, 'forward', solution.temperatureC, fwdMaxV, 160),
    [diode, solution.temperatureC, fwdMaxV],
  )
  const theoryRev = useMemo(
    () => generateTheoreticalCurve(diode, 'reverse', solution.temperatureC, revMaxV, 100),
    [diode, solution.temperatureC],
  )

  // Scale helpers depending on mode
  const renderSingleOrSemilog = () => {
    if (viewMode === 'forward') {
      const mapX = (v: number) => pad.left + (Math.max(0, Math.min(fwdMaxV, v)) / fwdMaxV) * plotW
      const mapY = (iMa: number) => pad.top + plotH - (Math.max(0, Math.min(fwdMaxMa, iMa)) / fwdMaxMa) * plotH
      const xTicks = Array.from({ length: 6 }, (_, i) => (fwdMaxV * i) / 5)
      const yTicks = Array.from({ length: 6 }, (_, i) => (fwdMaxMa * i) / 5)

      const pathD = theoryFwd
        .filter((p) => p.iDisplay <= fwdMaxMa * 1.04)
        .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${mapX(p.v).toFixed(1)} ${mapY(p.iDisplay).toFixed(1)}`)
        .join(' ')

      const knee = analysis.kneeEstimate

      return (
        <>
          {/* Grid */}
          {xTicks.map((t) => (
            <g key={`x-${t}`}>
              <line x1={mapX(t)} y1={pad.top} x2={mapX(t)} y2={pad.top + plotH} stroke="#e3eae7" strokeWidth="1" />
              <text x={mapX(t)} y={pad.top + plotH + 17} textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#4b5c63">
                {t.toFixed(2)}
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

          {/* Axis Labels */}
          <text x={pad.left + plotW / 2} y={height - 10} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#162127">
            Forward Diode Voltage, Vd (V)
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
            Forward Current, Id (mA)
          </text>

          {/* Theoretical curve */}
          {showTheory && (
            <path d={pathD} fill="none" stroke="#0f5c52" strokeWidth="2.2" strokeDasharray="5 3" opacity="0.78" />
          )}

          {/* Tangent line for knee voltage */}
          {showTangent && knee && (
            <g>
              <line
                x1={mapX(knee.kneeVoltageV)}
                y1={mapY(0)}
                x2={mapX(knee.linePoints[1].v)}
                y2={mapY(knee.linePoints[1].iMa)}
                stroke="#c23b2b"
                strokeWidth="1.6"
                strokeDasharray="4 3"
              />
              <circle cx={mapX(knee.kneeVoltageV)} cy={mapY(0)} r="4" fill="#c23b2b" />
              <text
                x={Math.min(pad.left + plotW - 60, Math.max(pad.left + 8, mapX(knee.kneeVoltageV) - 10))}
                y={mapY(0) - 8}
                fontSize="10"
                fontFamily="monospace"
                fontWeight="700"
                fill="#c23b2b"
              >
                Vk = {knee.kneeVoltageV.toFixed(2)} V
              </text>
            </g>
          )}

          {/* Recorded points */}
          {fwdObs.map((p) => {
            const cx = mapX(p.diodeVoltageExactV)
            const cy = mapY(p.currentExactA * 1e3)
            return (
              <circle
                key={p.id}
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
                    label: `${p.diodeVoltageV.toFixed(2)} V, ${p.currentDisplay.toFixed(2)} mA`,
                  })
                }
                onMouseLeave={() => setHovered(null)}
              />
            )
          })}

          {/* Live operating point marker */}
          {solution.bias === 'forward' && (
            <g>
              <line
                x1={mapX(solution.diodeVoltageExactV)}
                y1={pad.top + plotH}
                x2={mapX(solution.diodeVoltageExactV)}
                y2={mapY(solution.currentMaExact)}
                stroke="#c23b2b"
                strokeWidth="1"
                strokeDasharray="2 2"
                opacity="0.65"
              />
              <line
                x1={pad.left}
                y1={mapY(solution.currentMaExact)}
                x2={mapX(solution.diodeVoltageExactV)}
                y2={mapY(solution.currentMaExact)}
                stroke="#c23b2b"
                strokeWidth="1"
                strokeDasharray="2 2"
                opacity="0.65"
              />
              <circle
                cx={mapX(solution.diodeVoltageExactV)}
                cy={mapY(solution.currentMaExact)}
                r="6.5"
                fill="#c23b2b"
                fillOpacity="0.22"
              />
              <circle
                cx={mapX(solution.diodeVoltageExactV)}
                cy={mapY(solution.currentMaExact)}
                r="3.8"
                fill="#c23b2b"
                stroke="#ffffff"
                strokeWidth="1.5"
              />
            </g>
          )}
        </>
      )
    }

    if (viewMode === 'reverse') {
      const mapX = (vNeg: number) => pad.left + ((vNeg + revMaxV) / revMaxV) * plotW
      const mapY = (iUaNeg: number) => pad.top + (Math.min(revMaxUa, Math.abs(Math.min(0, iUaNeg))) / revMaxUa) * plotH
      const xTicks = Array.from({ length: 6 }, (_, i) => -revMaxV + (revMaxV * i) / 5)
      const yTicks = Array.from({ length: 6 }, (_, i) => -(revMaxUa * i) / 5)

      const pathD = theoryRev
        .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${mapX(p.v).toFixed(1)} ${mapY(p.iDisplay).toFixed(1)}`)
        .join(' ')

      return (
        <>
          {xTicks.map((t) => (
            <g key={`rx-${t}`}>
              <line x1={mapX(t)} y1={pad.top} x2={mapX(t)} y2={pad.top + plotH} stroke="#e3eae7" strokeWidth="1" />
              <text x={mapX(t)} y={pad.top - 8} textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#4b5c63">
                {t.toFixed(0)}
              </text>
            </g>
          ))}
          {yTicks.map((t) => (
            <g key={`ry-${t}`}>
              <line x1={pad.left} y1={mapY(t)} x2={pad.left + plotW} y2={mapY(t)} stroke="#e3eae7" strokeWidth="1" />
              <text x={pad.left + plotW + 6} y={mapY(t) + 3.5} textAnchor="start" fontSize="9.5" fontFamily="monospace" fill="#4b5c63">
                {t.toFixed(1)}
              </text>
            </g>
          ))}

          {/* Top & right axes (3rd quadrant orientation) */}
          <line x1={pad.left} y1={pad.top} x2={pad.left + plotW} y2={pad.top} stroke="#243647" strokeWidth="1.5" />
          <line x1={pad.left + plotW} y1={pad.top} x2={pad.left + plotW} y2={pad.top + plotH} stroke="#243647" strokeWidth="1.5" />

          <text x={pad.left + plotW / 2} y={height - 10} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#162127">
            Reverse Diode Voltage, −Vd (V)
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
            Reverse Current, −Ir (µA)
          </text>

          {showTheory && (
            <path d={pathD} fill="none" stroke="#243647" strokeWidth="2.2" strokeDasharray="5 3" opacity="0.8" />
          )}

          {revObs.map((p) => {
            const cx = mapX(p.diodeVoltageExactV)
            const cy = mapY(p.currentExactA * 1e6)
            return (
              <circle
                key={p.id}
                cx={cx}
                cy={cy}
                r="4.5"
                fill="#243647"
                stroke="#ffffff"
                strokeWidth="1.5"
                className="cursor-pointer"
                onMouseEnter={() =>
                  setHovered({
                    x: cx,
                    y: cy,
                    label: `${p.diodeVoltageV.toFixed(1)} V, ${p.currentDisplay.toFixed(1)} µA`,
                  })
                }
                onMouseLeave={() => setHovered(null)}
              />
            )
          })}

          {solution.bias === 'reverse' && (
            <g>
              <circle cx={mapX(solution.diodeVoltageExactV)} cy={mapY(solution.currentUaExact)} r="6.5" fill="#0284c7" fillOpacity="0.24" />
              <circle cx={mapX(solution.diodeVoltageExactV)} cy={mapY(solution.currentUaExact)} r="3.8" fill="#0284c7" stroke="#ffffff" strokeWidth="1.5" />
            </g>
          )}
        </>
      )
    }

    if (viewMode === 'combined') {
      const originX = pad.left + plotW * 0.45
      const originY = pad.top + plotH * 0.56
      const mapFwdX = (v: number) => originX + (v / fwdMaxV) * (pad.left + plotW - originX)
      const mapFwdY = (iMa: number) => originY - (Math.min(fwdMaxMa, iMa) / fwdMaxMa) * (originY - pad.top)
      const mapRevX = (vNeg: number) => originX - (Math.abs(vNeg) / revMaxV) * (originX - pad.left)
      const mapRevY = (iUaNeg: number) => originY + (Math.min(revMaxUa, Math.abs(iUaNeg)) / revMaxUa) * (pad.top + plotH - originY)

      const fwdPath = theoryFwd
        .filter((p) => p.iDisplay <= fwdMaxMa * 1.03)
        .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${mapFwdX(p.v).toFixed(1)} ${mapFwdY(p.iDisplay).toFixed(1)}`)
        .join(' ')
      const revPath = theoryRev
        .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${mapRevX(p.v).toFixed(1)} ${mapRevY(p.iDisplay).toFixed(1)}`)
        .join(' ')

      return (
        <>
          {/* Subtle Quadrant Tint */}
          <rect x={originX} y={pad.top} width={pad.left + plotW - originX} height={originY - pad.top} fill="#e6f2ef" fillOpacity="0.35" />
          <rect x={pad.left} y={originY} width={originX - pad.left} height={pad.top + plotH - originY} fill="#e8eef2" fillOpacity="0.45" />

          {/* Axes */}
          <line x1={pad.left} y1={originY} x2={pad.left + plotW} y2={originY} stroke="#243647" strokeWidth="1.6" />
          <line x1={originX} y1={pad.top} x2={originX} y2={pad.top + plotH} stroke="#243647" strokeWidth="1.6" />

          {/* Quadrant Labels */}
          <text x={originX + 8} y={pad.top + 15} textAnchor="start" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#0f5c52">
            +I (0 to {fwdMaxMa} mA)
          </text>
          <text x={pad.left + 8} y={pad.top + plotH - 8} textAnchor="start" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#243647">
            −I (0 to −{revMaxUa} µA)
          </text>
          <text x={pad.left + plotW - 4} y={originY + 14} textAnchor="end" fontSize="10" fontFamily="monospace" fill="#4b5c63">
            +{fwdMaxV.toFixed(2)} V
          </text>
          <text x={pad.left + 4} y={originY - 6} textAnchor="start" fontSize="10" fontFamily="monospace" fill="#4b5c63">
            −{revMaxV} V
          </text>
          <text x={originX + 4} y={originY + 13} fontSize="10" fontFamily="monospace" fill="#4b5c63">0</text>
          <text x={pad.left + plotW / 2} y={height - 10} textAnchor="middle" fontSize="11" fontWeight="600" fill="#162127">
            Dual-Scale Characteristics (Forward mA · Reverse µA)
          </text>

          {showTheory && (
            <>
              <path d={fwdPath} fill="none" stroke="#0f5c52" strokeWidth="2.1" />
              <path d={revPath} fill="none" stroke="#243647" strokeWidth="2.1" />
            </>
          )}

          {fwdObs.map((p) => (
            <circle key={p.id} cx={mapFwdX(p.diodeVoltageExactV)} cy={mapFwdY(p.currentExactA * 1e3)} r="3.6" fill="#0f5c52" stroke="#fff" strokeWidth="1" />
          ))}
          {revObs.map((p) => (
            <circle key={p.id} cx={mapRevX(p.diodeVoltageExactV)} cy={mapRevY(p.currentExactA * 1e6)} r="3.6" fill="#243647" stroke="#fff" strokeWidth="1" />
          ))}

          {solution.bias === 'forward' ? (
            <circle cx={mapFwdX(solution.diodeVoltageExactV)} cy={mapFwdY(solution.currentMaExact)} r="4.5" fill="#c23b2b" stroke="#fff" strokeWidth="1.5" />
          ) : (
            <circle cx={mapRevX(solution.diodeVoltageExactV)} cy={mapRevY(solution.currentUaExact)} r="4.5" fill="#0284c7" stroke="#fff" strokeWidth="1.5" />
          )}
        </>
      )
    }

    // Semi-log ln(I) vs Vj plot for Ideality Factor η
    const valid = fwdObs.filter((p) => p.currentExactA >= 5e-5 && p.currentExactA <= 0.03)
    const minX = diode.id === 'silicon' ? 0.35 : 0.05
    const maxX = diode.id === 'silicon' ? 0.85 : 0.4
    const minY = -12
    const maxY = -3
    const mapX = (v: number) => pad.left + ((Math.max(minX, Math.min(maxX, v)) - minX) / (maxX - minX)) * plotW
    const mapY = (lnI: number) => pad.top + plotH - ((Math.max(minY, Math.min(maxY, lnI)) - minY) / (maxY - minY)) * plotH

    const reg = analysis.regression
    const xTicks = Array.from({ length: 6 }, (_, i) => minX + ((maxX - minX) * i) / 5)
    const yTicks = [-12, -10, -8, -6, -4, -3]

    return (
      <>
        {xTicks.map((t) => (
          <g key={`sx-${t}`}>
            <line x1={mapX(t)} y1={pad.top} x2={mapX(t)} y2={pad.top + plotH} stroke="#e3eae7" strokeWidth="1" />
            <text x={mapX(t)} y={pad.top + plotH + 17} textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#4b5c63">
              {t.toFixed(2)}
            </text>
          </g>
        ))}
        {yTicks.map((t) => (
          <g key={`sy-${t}`}>
            <line x1={pad.left} y1={mapY(t)} x2={pad.left + plotW} y2={mapY(t)} stroke="#e3eae7" strokeWidth="1" />
            <text x={pad.left - 8} y={mapY(t) + 3.5} textAnchor="end" fontSize="10" fontFamily="monospace" fill="#4b5c63">
              {t}
            </text>
          </g>
        ))}

        <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + plotH} stroke="#243647" strokeWidth="1.5" />
        <line x1={pad.left} y1={pad.top + plotH} x2={pad.left + plotW} y2={pad.top + plotH} stroke="#243647" strokeWidth="1.5" />

        <text x={pad.left + plotW / 2} y={height - 10} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#162127">
          Intrinsic Junction Voltage, Vj = Vd − Id·rb (V)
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
          ln(Id in A)
        </text>

        {reg && (() => {
          const xStart = Math.max(minX, (minY - reg.intercept) / reg.slope)
          const xEnd = Math.min(maxX, (maxY - reg.intercept) / reg.slope)
          const yStart = reg.slope * xStart + reg.intercept
          const yEnd = reg.slope * xEnd + reg.intercept
          return (
            <line
              x1={mapX(xStart)}
              y1={mapY(yStart)}
              x2={mapX(xEnd)}
              y2={mapY(yEnd)}
              stroke="#c23b2b"
              strokeWidth="1.9"
              strokeDasharray="5 3"
            />
          )
        })()}

        {valid.map((p) => {
          const vj = p.diodeVoltageExactV - p.currentExactA * diode.bulkResistanceOhm
          const lnI = Math.log(p.currentExactA)
          const cx = mapX(vj)
          const cy = mapY(lnI)
          return (
            <circle
              key={p.id}
              cx={cx}
              cy={cy}
              r="4.5"
              fill="#0f5c52"
              stroke="#fff"
              strokeWidth="1.5"
              onMouseEnter={() =>
                setHovered({
                  x: cx,
                  y: cy,
                  label: `Vj ${vj.toFixed(3)} V, ln(I) = ${lnI.toFixed(2)}`,
                })
              }
              onMouseLeave={() => setHovered(null)}
            />
          )
        })}

        {valid.length < 2 && (
          <text x={pad.left + plotW / 2} y={pad.top + plotH / 2} textAnchor="middle" fontSize="12" fill="#4b5c63">
            Record ≥ 2 forward points (0.05–30 mA) to fit η
          </text>
        )}
      </>
    )
  }

  const modeButtons: { id: GraphViewMode; label: string }[] = [
    { id: 'forward', label: 'Forward (mA)' },
    { id: 'reverse', label: 'Reverse (µA)' },
    { id: 'combined', label: 'Combined' },
    { id: 'semilog', label: 'ln(I) vs Vj' },
  ]

  return (
    <div className="rounded-xl border border-rule bg-panel shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-4 py-2.5">
        <h2 className="text-sm font-bold text-ink">
          Live V-I Characteristics
          <span className="ml-2 font-mono text-[11px] font-medium text-ink-muted">
            {diode.symbol} @ {solution.temperatureC.toFixed(0)}°C
          </span>
        </h2>

        <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Graph view mode">
          {modeButtons.map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setViewMode(btn.id)}
              aria-pressed={viewMode === btn.id}
              className={`rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                viewMode === btn.id
                  ? 'bg-lab-primary text-white'
                  : 'bg-panel-subtle text-ink-muted hover:text-ink'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-2 py-2 sm:px-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full"
          role="img"
          aria-label={`V-I characteristics plot in ${viewMode} mode for ${diode.name}`}
        >
          {renderSingleOrSemilog()}
          {hovered && (
            <g transform={`translate(${Math.min(width - 155, Math.max(8, hovered.x + 10))}, ${Math.max(10, hovered.y - 28)})`}>
              <rect width="146" height="22" rx="4" fill="#162127" />
              <text x="73" y="14.5" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#d7f29e">
                {hovered.label}
              </text>
            </g>
          )}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule bg-panel-subtle px-4 py-2 text-[11px] text-ink-muted">
        <div className="flex flex-wrap items-center gap-3">
          {viewMode !== 'semilog' && (
            <label className="inline-flex cursor-pointer items-center gap-1.5">
              <input
                type="checkbox"
                checked={showTheory}
                onChange={(e) => setShowTheory(e.target.checked)}
                className="accent-lab-primary"
              />
              Shockley Model Curve
            </label>
          )}
          {viewMode === 'forward' && (
            <label className="inline-flex cursor-pointer items-center gap-1.5">
              <input
                type="checkbox"
                checked={showTangent}
                onChange={(e) => setShowTangent(e.target.checked)}
                className="accent-lead-pos"
              />
              Knee Tangent (Vₖ)
            </label>
          )}
        </div>
        <div className="flex items-center gap-3 font-mono text-[10px]">
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full bg-lead-pos" /> Live
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full bg-lab-primary" /> Recorded ({diodeObs.length})
          </span>
        </div>
      </div>
    </div>
  )
}
