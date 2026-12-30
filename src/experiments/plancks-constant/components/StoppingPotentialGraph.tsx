import { useState } from 'react'
import {
  generatePhotocurrentCurve,
  type PhotoelectricSolution,
} from '../physics/photoelectricModel'
import type { PhotoelectricAnalysisSummary } from '../physics/calculations'
import { LIGHT_SOURCES, PHOTOCELL_METER_SPEC } from '../physics/photoelectricPresets'

export type PhotoGraphMode = 'vs-vs-nu' | 'iv-curve'

interface StoppingPotentialGraphProps {
  analysis: PhotoelectricAnalysisSummary
  solution: PhotoelectricSolution
  compact?: boolean
  defaultMode?: PhotoGraphMode
}

export function StoppingPotentialGraph({
  analysis,
  solution,
  compact = false,
  defaultMode = 'vs-vs-nu',
}: StoppingPotentialGraphProps) {
  const [mode, setMode] = useState<PhotoGraphMode>(defaultMode)
  const [hovered, setHovered] = useState<{ x: number; y: number; text: string } | null>(null)

  const width = compact ? 520 : 680
  const height = compact ? 290 : 370
  const pad = { top: 28, right: 28, bottom: 50, left: 64 }
  const plotW = width - pad.left - pad.right
  const plotH = height - pad.top - pad.bottom

  const renderVsVsNu = () => {
    const minNu14 = 3.5
    const maxNu14 = 8.0
    const maxV = Math.max(1.8, ...analysis.validRows.map((r) => Math.ceil((r.stoppingPotentialV + 0.2) * 5) / 5))

    const mapX = (nu14: number) => pad.left + ((Math.max(minNu14, Math.min(maxNu14, nu14)) - minNu14) / (maxNu14 - minNu14)) * plotW
    const mapY = (v: number) => pad.top + plotH - (Math.max(0, Math.min(maxV, v)) / maxV) * plotH

    const xTicks = [4, 5, 6, 7, 8]
    const yTicks = Array.from({ length: 5 }, (_, i) => (maxV * i) / 4)

    const reg = analysis.regression
    const olsLine = (() => {
      if (!reg) return null
      const m = reg.slopeVsPerHz * 1e14 // V per 1e14 Hz
      const c = reg.interceptV
      const x1 = Math.max(minNu14, (0 - c) / m)
      const x2 = Math.min(maxNu14, (maxV - c) / m)
      if (x2 <= x1) return null
      return {
        x1: mapX(x1),
        y1: mapY(m * x1 + c),
        x2: mapX(x2),
        y2: mapY(m * x2 + c),
        nu014: -c / m,
      }
    })()

    return (
      <>
        {xTicks.map((t) => (
          <g key={`nx-${t}`}>
            <line x1={mapX(t)} y1={pad.top} x2={mapX(t)} y2={pad.top + plotH} stroke="#e3eae7" strokeWidth="1" />
            <text x={mapX(t)} y={pad.top + plotH + 17} textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#4b5c63">
              {t.toFixed(1)}
            </text>
          </g>
        ))}
        {yTicks.map((t) => (
          <g key={`vy-${t}`}>
            <line x1={pad.left} y1={mapY(t)} x2={pad.left + plotW} y2={mapY(t)} stroke="#e3eae7" strokeWidth="1" />
            <text x={pad.left - 8} y={mapY(t) + 3.5} textAnchor="end" fontSize="10" fontFamily="monospace" fill="#4b5c63">
              {t.toFixed(2)}
            </text>
          </g>
        ))}

        <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + plotH} stroke="#243647" strokeWidth="1.5" />
        <line x1={pad.left} y1={pad.top + plotH} x2={pad.left + plotW} y2={pad.top + plotH} stroke="#243647" strokeWidth="1.5" />

        <text x={pad.left + plotW / 2} y={height - 10} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#162127">
          Frequency, ν (×10¹⁴ Hz)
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
          Stopping Potential, Vs (V)
        </text>

        {olsLine && (
          <g>
            <line
              x1={olsLine.x1}
              y1={olsLine.y1}
              x2={olsLine.x2}
              y2={olsLine.y2}
              stroke="#0f5c52"
              strokeWidth="2.1"
            />
            {olsLine.nu014 >= minNu14 && olsLine.nu014 <= maxNu14 && (
              <g>
                <circle cx={mapX(olsLine.nu014)} cy={mapY(0)} r="4" fill="#dc2626" />
                <text
                  x={Math.max(pad.left + 8, mapX(olsLine.nu014) + 14)}
                  y={mapY(0) - 8}
                  fontSize="9.5"
                  fontFamily="monospace"
                  fontWeight="700"
                  fill="#dc2626"
                >
                  ν₀ = {olsLine.nu014.toFixed(2)}×10¹⁴ Hz
                </text>
              </g>
            )}
          </g>
        )}

        {analysis.validRows.map((r) => {
          const nu14 = r.frequencyHz / 1e14
          const cx = mapX(nu14)
          const cy = mapY(r.stoppingPotentialV)
          const colour = LIGHT_SOURCES.find((l) => l.label.toLowerCase() === r.colourLabel.toLowerCase())?.colorHex ?? '#0f5c52'
          return r.source === 'user' ? (
            <polygon
              key={r.id}
              points={`${cx},${cy - 6} ${cx + 6},${cy} ${cx},${cy + 6} ${cx - 6},${cy}`}
              fill="#d97706"
              stroke="#ffffff"
              strokeWidth="1.5"
              className="cursor-pointer"
              onMouseEnter={() =>
                setHovered({
                  x: cx,
                  y: cy,
                  text: `[User] ${r.colourLabel}: ${nu14.toFixed(3)}×10¹⁴ Hz, ${r.stoppingPotentialV.toFixed(2)} V`,
                })
              }
              onMouseLeave={() => setHovered(null)}
            />
          ) : (
            <circle
              key={r.id}
              cx={cx}
              cy={cy}
              r="5.2"
              fill={colour}
              stroke="#ffffff"
              strokeWidth="1.5"
              className="cursor-pointer"
              onMouseEnter={() =>
                setHovered({
                  x: cx,
                  y: cy,
                  text: `[Sim] ${r.colourLabel}: ${nu14.toFixed(3)}×10¹⁴ Hz, ${r.stoppingPotentialV.toFixed(2)} V`,
                })
              }
              onMouseLeave={() => setHovered(null)}
            />
          )
        })}

        {analysis.validRows.length === 0 && (
          <text x={pad.left + plotW / 2} y={pad.top + plotH / 2} textAnchor="middle" fontSize="12" fill="#4b5c63">
            Record stopping potentials for Blue, Green, Orange &amp; Red to fit h
          </text>
        )}

        {reg && (
          <g transform={`translate(${pad.left + 12}, ${pad.top + 10})`}>
            <rect width="234" height="40" rx="5" fill="#f7f9f8" stroke="#d4dcd8" strokeWidth="1" />
            <text x="10" y="16" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#162127">
              h = {reg.planckHJs.toExponential(3)} J·s (Err: {reg.percentErrorPct.toFixed(2)}%)
            </text>
            <text x="10" y="31" fontSize="10" fontFamily="monospace" fill="#0f5c52">
              φ = {reg.extractedWorkFunctionEv.toFixed(2)} eV · R² = {reg.rSquared.toFixed(5)}
            </text>
          </g>
        )}
      </>
    )
  }

  const renderIVCurve = () => {
    const minV = PHOTOCELL_METER_SPEC.voltmeterMinV
    const maxV = PHOTOCELL_METER_SPEC.voltmeterMaxV
    const maxI = PHOTOCELL_METER_SPEC.microammeterMaxUa
    const mapX = (v: number) => pad.left + ((v - minV) / (maxV - minV)) * plotW
    const mapY = (i: number) => pad.top + plotH - (Math.max(0, Math.min(maxI, i)) / maxI) * plotH

    const curve = generatePhotocurrentCurve(
      {
        colourId: solution.colourId,
        frequencyHz: solution.frequencyHz,
        workFunctionEv: solution.workFunctionEv,
        intensityPct: solution.intensityPct,
      },
      100,
    )
    const colour = LIGHT_SOURCES.find((l) => l.id === solution.colourId)?.colorHex ?? '#0f5c52'
    const pathD = curve
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${mapX(p.v).toFixed(1)} ${mapY(p.iUa).toFixed(1)}`)
      .join(' ')

    const xTicks = [-2, -1, 0, 1, 2]
    const yTicks = [0, 3, 6, 9, 12, 15]

    return (
      <>
        {xTicks.map((t) => (
          <g key={`ivx-${t}`}>
            <line x1={mapX(t)} y1={pad.top} x2={mapX(t)} y2={pad.top + plotH} stroke="#e3eae7" strokeWidth="1" />
            <text x={mapX(t)} y={pad.top + plotH + 17} textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#4b5c63">
              {t > 0 ? `+${t}` : t}
            </text>
          </g>
        ))}
        {yTicks.map((t) => (
          <g key={`ivy-${t}`}>
            <line x1={pad.left} y1={mapY(t)} x2={pad.left + plotW} y2={mapY(t)} stroke="#e3eae7" strokeWidth="1" />
            <text x={pad.left - 8} y={mapY(t) + 3.5} textAnchor="end" fontSize="10" fontFamily="monospace" fill="#4b5c63">
              {t}
            </text>
          </g>
        ))}

        {/* Zero voltage vertical axis */}
        <line x1={mapX(0)} y1={pad.top} x2={mapX(0)} y2={pad.top + plotH} stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="4 3" />
        <line x1={pad.left} y1={pad.top + plotH} x2={pad.left + plotW} y2={pad.top + plotH} stroke="#243647" strokeWidth="1.5" />
        <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + plotH} stroke="#243647" strokeWidth="1.5" />

        <text x={pad.left + plotW / 2} y={height - 10} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#162127">
          Applied Collector Voltage, V (V)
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
          Photocurrent, I (µA)
        </text>

        <path d={pathD} fill="none" stroke={colour} strokeWidth="2.4" />

        {/* Stopping potential intercept marker */}
        {solution.isAboveThreshold && (
          <g>
            <circle cx={mapX(-solution.stoppingPotentialExactV)} cy={mapY(0)} r="4.5" fill="#dc2626" />
            <text
              x={Math.max(pad.left + 8, mapX(-solution.stoppingPotentialExactV) - 18)}
              y={mapY(0) - 10}
              fontSize="9.5"
              fontFamily="monospace"
              fontWeight="700"
              fill="#dc2626"
            >
              −Vs={(-solution.stoppingPotentialReadingV).toFixed(2)}V
            </text>
          </g>
        )}

        {/* Live operating point */}
        <circle
          cx={mapX(solution.appliedVoltageV)}
          cy={mapY(solution.photocurrentExactUa)}
          r="5.5"
          fill={colour}
          stroke="#ffffff"
          strokeWidth="1.6"
        />
      </>
    )
  }

  return (
    <div className="rounded-xl border border-rule bg-panel shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-4 py-2.5">
        <h2 className="text-sm font-bold text-ink">
          {mode === 'vs-vs-nu' ? 'Live Graph: Stopping Potential (Vs) vs Frequency (ν)' : 'Photocurrent (I) vs Collector Voltage (V)'}
        </h2>
        <div className="flex gap-1" role="group" aria-label="Photocell graph mode">
          <button
            type="button"
            onClick={() => setMode('vs-vs-nu')}
            aria-pressed={mode === 'vs-vs-nu'}
            className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
              mode === 'vs-vs-nu' ? 'bg-lab-primary text-white' : 'bg-panel-subtle text-ink-muted hover:text-ink'
            }`}
          >
            Vs vs ν
          </button>
          <button
            type="button"
            onClick={() => setMode('iv-curve')}
            aria-pressed={mode === 'iv-curve'}
            className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
              mode === 'iv-curve' ? 'bg-lab-primary text-white' : 'bg-panel-subtle text-ink-muted hover:text-ink'
            }`}
          >
            I vs V
          </button>
        </div>
      </div>

      <div className="px-2 py-2 sm:px-3">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label={`Photocell plot in ${mode} mode`}>
          {mode === 'vs-vs-nu' ? renderVsVsNu() : renderIVCurve()}
          {hovered && (
            <g transform={`translate(${Math.min(width - 236, Math.max(8, hovered.x + 10))}, ${Math.max(8, hovered.y - 28)})`}>
              <rect width="228" height="22" rx="4" fill="#162127" />
              <text x="114" y="14.5" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#d7f29e">
                {hovered.text}
              </text>
            </g>
          )}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule bg-panel-subtle px-4 py-2 text-[11px] text-ink-muted">
        <span className="font-mono text-[10px]">
          {mode === 'vs-vs-nu'
            ? 'Vs = (h/e)ν − φ/e  ⇒  h = e × slope'
            : `Intensity: ${solution.intensityPct}% · φ = ${solution.workFunctionEv.toFixed(2)} eV`}
        </span>
        <div className="flex items-center gap-3 font-mono text-[10px]">
          <span>Simulated: {analysis.simulatedCount}</span>
          <span className="text-amber-700">User: {analysis.userCount}</span>
        </div>
      </div>
    </div>
  )
}
