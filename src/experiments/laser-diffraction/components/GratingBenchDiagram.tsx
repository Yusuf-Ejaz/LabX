import { useState } from 'react'
import {
  wavelengthToCssColor,
  type GratingOpticsSolution,
} from '../physics/gratingModel'

type ApparatusKey = 'laser' | 'grating' | 'bench' | 'screen' | 'maxima'

interface GratingBenchDiagramProps {
  solution: GratingOpticsSolution
  selectedOrder: number
  onSelectOrder: (order: number) => void
  onToggleLaser: () => void
  compact?: boolean
}

export function GratingBenchDiagram({
  solution,
  selectedOrder,
  onSelectOrder,
  onToggleLaser,
  compact = false,
}: GratingBenchDiagramProps) {
  const [selectedPart, setSelectedPart] = useState<ApparatusKey>('grating')
  const beamColor = wavelengthToCssColor(solution.wavelengthNm)

  // Optical bench layout (viewBox 0..780 x 0..340)
  const axisY = 165
  const laserX = 112
  const gratingX = 248
  // Screen shifts smoothly along optical bench with D (20..100 cm)
  const screenX = gratingX + 140 + ((solution.screenDistanceCm - 20) / 80) * 280
  const maxHalfScreenH = 112
  const maxOrderDispCm = Math.max(
    40,
    ...solution.orders
      .filter((o) => o.isPossible && Number.isFinite(o.displacementExactCm))
      .map((o) => o.displacementExactCm),
  )

  const dispToOffsetPx = (xCm: number) => {
    const scale = maxHalfScreenH / (maxOrderDispCm * 1.12)
    return Math.min(maxHalfScreenH, xCm * scale)
  }

  // Visual ruling density inside the mounted vertical grating
  const visualRulings = Math.max(6, Math.min(18, Math.round(solution.linesPerInch / 1000)))
  const selectedOrdObj = solution.selectedOrderResult

  const inspector: Record<ApparatusKey, { title: string; subtitle: string; detail: string; metric: string }> = {
    laser: {
      title: 'Monochromatic Laser Source',
      subtitle: solution.laserOn ? 'Emission ACTIVE (safety shutter open)' : 'Laser powered OFF',
      detail: 'Produces a narrow, coherent beam normal to the diffraction grating plane. Use the power switch to toggle illumination.',
      metric: `λ = ${solution.wavelengthNm.toFixed(1)} nm (${solution.laserOn ? 'ON' : 'OFF'})`,
    },
    grating: {
      title: 'Vertical Transmission Diffraction Grating',
      subtitle: `${solution.linesPerInch.toLocaleString()} lines/inch (${solution.linesPerMm.toFixed(0)} lines/mm)`,
      detail: 'Parallel ruled slits cause constructive interference only at discrete angles satisfying nλ = g·sinθ, where g = 2.54 / N cm.',
      metric: `g = ${(solution.gratingElementCm * 1e4).toFixed(3)} µm`,
    },
    bench: {
      title: 'Calibrated Optical Bench & Metre Scale',
      subtitle: 'Perpendicular distance D (LC = 0.1 cm)',
      detail: 'Keeps the laser, vertical grating holder, and observation screen strictly coaxial and perpendicular so sinθ = x / √(x² + D²).',
      metric: `D = ${solution.screenDistanceCm.toFixed(1)} cm`,
    },
    screen: {
      title: 'White Observation Screen',
      subtitle: 'Symmetrical diffraction orders on cm scale',
      detail: 'Displays the undiffracted central maximum (n = 0) and symmetric left/right higher-order maxima (±1, ±2, ...).',
      metric: `Max order: n = ±${solution.maxOrder}`,
    },
    maxima: {
      title: `Selected Order (n = ±${selectedOrder})`,
      subtitle: selectedOrdObj.isZeroOrder
        ? 'Central undiffracted maximum'
        : selectedOrdObj.isPossible
          ? 'Constructive interference maximum'
          : 'Physically impossible (nλ ≥ g)',
      detail: selectedOrdObj.isZeroOrder
        ? 'At n = 0, path difference is zero for every wavelength, so θ₀ = 0° and λ = g·sinθ/n is undefined.'
        : selectedOrdObj.isPossible
          ? `Path difference equals ${selectedOrder}λ between adjacent slits, shifting this bright spot symmetrically to ±${selectedOrdObj.meanDisplacementCm.toFixed(1)} cm.`
          : `Requires sinθ = ${selectedOrdObj.sinTheta.toFixed(2)} > 1, which cannot propagate past the grating.`,
      metric: selectedOrdObj.isPossible
        ? `θ = ${selectedOrdObj.angleDeg.toFixed(2)}° · x = ±${selectedOrdObj.meanDisplacementCm.toFixed(1)} cm`
        : 'sinθ > 1 (N/A)',
    },
  }

  const info = inspector[selectedPart]

  return (
    <div className="rounded-xl border border-rule bg-panel shadow-xs">
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: solution.laserOn ? beamColor : '#94a3b8' }}
              aria-hidden="true"
            />
            <h2 className="text-sm font-bold text-ink">
              Interactive Optical Bench Apparatus
            </h2>
            <span className="rounded border border-rule bg-panel-subtle px-2 py-0.5 font-mono text-[11px] font-semibold text-ink-muted">
              Max Order: ±{solution.maxOrder}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleLaser}
            aria-pressed={solution.laserOn}
            className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
              solution.laserOn
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'border border-rule bg-panel-subtle text-ink hover:bg-lab-primary hover:text-white'
            }`}
          >
            Laser: {solution.laserOn ? 'ON' : 'OFF'}
          </button>
        </div>
      )}

      <div className="bg-[#141c21] px-2 py-3 sm:px-4">
        <svg
          viewBox="0 0 780 340"
          className="mx-auto h-auto w-full select-none"
          role="img"
          aria-label={`Diffraction grating optical bench diagram. Laser ${solution.laserOn ? 'ON' : 'OFF'} at ${solution.wavelengthNm} nm, grating ${solution.linesPerInch} lines per inch, distance D=${solution.screenDistanceCm} cm, observable orders 0 to plus-or-minus ${solution.maxOrder}.`}
        >
          {/* Backdrop */}
          <rect x="6" y="6" width="768" height="328" rx="12" fill="#182228" stroke="#2d3c47" strokeWidth="1" />

          {/* Optical Bench Rail & cm graduations */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect calibrated optical bench"
            onClick={() => setSelectedPart('bench')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelectedPart('bench')}
            className="cursor-pointer focus:outline-none"
          >
            <rect
              x="28"
              y="286"
              width="724"
              height="20"
              rx="4"
              fill="#2b3a45"
              stroke={selectedPart === 'bench' ? '#38bdf8' : '#435766'}
              strokeWidth={selectedPart === 'bench' ? 2 : 1}
            />
            {Array.from({ length: 19 }, (_, i) => {
              const x = 44 + i * 38
              return (
                <line
                  key={x}
                  x1={x}
                  y1="286"
                  x2={x}
                  y2={i % 2 === 0 ? 296 : 292}
                  stroke="#94a3b8"
                  strokeWidth="1"
                />
              )
            })}
            <text x="390" y="321" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#9fb2bf">
              OPTICAL BENCH — Top View (Coaxial Alignment · LC = 0.1 cm)
            </text>
          </g>

          {/* Optical Axis */}
          <line
            x1={laserX}
            y1={axisY}
            x2={screenX}
            y2={axisY}
            stroke="#516674"
            strokeWidth="1"
            strokeDasharray="6 5"
          />

          {/* Distance D bracket */}
          <line x1={gratingX} y1="274" x2={screenX} y2="274" stroke="#93c5fd" strokeWidth="1.6" />
          <line x1={gratingX} y1="268" x2={gratingX} y2="280" stroke="#93c5fd" strokeWidth="1.6" />
          <line x1={screenX} y1="268" x2={screenX} y2="280" stroke="#93c5fd" strokeWidth="1.6" />
          <text
            x={(gratingX + screenX) / 2}
            y="265"
            textAnchor="middle"
            fontSize="10.5"
            fontFamily="monospace"
            fontWeight="700"
            fill="#93c5fd"
          >
            D = {solution.screenDistanceCm.toFixed(1)} cm
          </text>

          {/* Diffracted Rays (when laser is ON) */}
          {solution.laserOn && (
            <g>
              {/* Incident laser beam to grating */}
              <line
                x1={laserX + 18}
                y1={axisY}
                x2={gratingX}
                y2={axisY}
                stroke={beamColor}
                strokeWidth="3.2"
              />
              {/* Diffracted beams for each observable order */}
              {solution.orders.map((ord) => {
                if (!ord.isPossible) return null
                const isSel = ord.order === selectedOrder
                if (ord.order === 0) {
                  return (
                    <line
                      key="ray-0"
                      x1={gratingX}
                      y1={axisY}
                      x2={screenX}
                      y2={axisY}
                      stroke={beamColor}
                      strokeWidth={isSel ? 3.2 : 2.2}
                      opacity="0.95"
                    />
                  )
                }
                const dy = dispToOffsetPx(ord.displacementExactCm)
                return (
                  <g key={`ray-${ord.order}`}>
                    <line
                      x1={gratingX}
                      y1={axisY}
                      x2={screenX}
                      y2={axisY - dy}
                      stroke={beamColor}
                      strokeWidth={isSel ? 2.6 : 1.4}
                      opacity={isSel ? 1 : 0.65}
                    />
                    <line
                      x1={gratingX}
                      y1={axisY}
                      x2={screenX}
                      y2={axisY + dy}
                      stroke={beamColor}
                      strokeWidth={isSel ? 2.6 : 1.4}
                      opacity={isSel ? 1 : 0.65}
                    />
                    {/* Angle arc for selected order */}
                    {isSel && (
                      <g>
                        <path
                          d={`M ${gratingX + 46} ${axisY} A 46 46 0 0 0 ${
                            gratingX + 46 * Math.cos(Math.atan2(dy, screenX - gratingX))
                          } ${axisY - 46 * Math.sin(Math.atan2(dy, screenX - gratingX))}`}
                          fill="none"
                          stroke="#fde047"
                          strokeWidth="1.6"
                        />
                        <text
                          x={gratingX + 54}
                          y={axisY - Math.max(6, Math.min(16, Math.tan(Math.atan2(dy, screenX - gratingX)) * 54 * 0.45))}
                          fontSize="9.5"
                          fontFamily="monospace"
                          fontWeight="700"
                          fill="#fde047"
                        >
                          θ{ord.order}={ord.angleDeg.toFixed(1)}°
                        </text>
                      </g>
                    )}
                  </g>
                )
              })}
            </g>
          )}

          {/* 1. LASER SOURCE */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect monochromatic laser source"
            onClick={() => setSelectedPart('laser')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelectedPart('laser')}
            className="cursor-pointer focus:outline-none"
          >
            <rect x="64" y={axisY + 20} width="16" height={286 - (axisY + 20)} fill="#3b4e5c" />
            <rect
              x="28"
              y={axisY - 22}
              width="96"
              height="44"
              rx="6"
              fill="#222e38"
              stroke={selectedPart === 'laser' ? '#38bdf8' : '#4a6070'}
              strokeWidth={selectedPart === 'laser' ? 2.5 : 1.5}
            />
            <rect x="124" y={axisY - 8} width="8" height="16" rx="1" fill="#162026" />
            <circle
              cx="110"
              cy={axisY}
              r="5"
              fill={solution.laserOn ? beamColor : '#475569'}
            />
            <text x="72" y={axisY - 4} textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#e2e8f0">
              LASER
            </text>
            <text x="72" y={axisY + 11} textAnchor="middle" fontSize="9" fontFamily="monospace" fill={solution.laserOn ? '#d7f29e' : '#94a3b8'}>
              {solution.laserOn ? `${solution.wavelengthNm.toFixed(1)}nm` : 'OFF'}
            </text>
            <text x="76" y={axisY - 32} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#e2e8f0">
              Laser Source
            </text>
          </g>

          {/* 2. VERTICAL DIFFRACTION GRATING */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect vertical diffraction grating"
            onClick={() => setSelectedPart('grating')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelectedPart('grating')}
            className="cursor-pointer focus:outline-none"
          >
            <rect x={gratingX - 7} y={axisY + 62} width="14" height={286 - (axisY + 62)} fill="#3b4e5c" />
            <rect
              x={gratingX - 8}
              y={axisY - 60}
              width="16"
              height="120"
              rx="2"
              fill="#d8edf2"
              fillOpacity="0.28"
              stroke={selectedPart === 'grating' ? '#38bdf8' : '#7ea6b8'}
              strokeWidth={selectedPart === 'grating' ? 2.5 : 1.5}
            />
            {/* Ruling marks */}
            {Array.from({ length: visualRulings }, (_, i) => {
              const y = axisY - 52 + (i * 104) / (visualRulings - 1)
              return (
                <line
                  key={y}
                  x1={gratingX - 5}
                  y1={y}
                  x2={gratingX + 5}
                  y2={y}
                  stroke="#b6e3ee"
                  strokeWidth="0.9"
                  opacity="0.7"
                />
              )
            })}
            <text x={gratingX} y={axisY - 78} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#e2e8f0">
              Diffraction Grating
            </text>
            <text x={gratingX} y={axisY - 66} textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#93c5fd">
              {solution.linesPerInch.toLocaleString()} LPI
            </text>
          </g>

          {/* 3. WHITE OBSERVATION SCREEN & MAXIMA */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect white observation screen"
            onClick={() => setSelectedPart('screen')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelectedPart('screen')}
            className="cursor-pointer focus:outline-none"
          >
            <rect x={screenX - 4} y="276" width="18" height="10" fill="#475569" />
            <rect
              x={screenX}
              y={axisY - maxHalfScreenH - 12}
              width="12"
              height={maxHalfScreenH * 2 + 24}
              rx="2"
              fill="#f8faf9"
              stroke={selectedPart === 'screen' ? '#0f5c52' : '#94a3b8'}
              strokeWidth={selectedPart === 'screen' ? 3 : 1.5}
            />
            <text x={screenX + 6} y={axisY - maxHalfScreenH - 22} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#e2e8f0">
              Screen
            </text>

            {/* Bright Diffraction Spots on screen */}
            {solution.laserOn &&
              solution.orders.map((ord) => {
                if (!ord.isPossible) return null
                const isSel = ord.order === selectedOrder
                const dy = ord.order === 0 ? 0 : dispToOffsetPx(ord.displacementExactCm)
                const positions = ord.order === 0 ? [axisY] : [axisY - dy, axisY + dy]
                return (
                  <g
                    key={`spot-${ord.order}`}
                    onClick={(e) => {
                      e.stopPropagation()
                      onSelectOrder(ord.order)
                      setSelectedPart('maxima')
                    }}
                    className="cursor-pointer"
                  >
                    {positions.map((py, idx) => (
                      <g key={`${ord.order}-${idx}`}>
                        <circle
                          cx={screenX + 6}
                          cy={py}
                          r={ord.order === 0 ? 5.5 : isSel ? 5 : 3.8}
                          fill={beamColor}
                          stroke={isSel ? '#fde047' : '#ffffff'}
                          strokeWidth={isSel ? 1.8 : 0.8}
                        />
                        <text
                          x={screenX + 20}
                          y={py + 3.5}
                          fontSize="9.5"
                          fontFamily="monospace"
                          fontWeight={isSel ? '700' : '500'}
                          fill={isSel ? '#fde047' : '#cbd5e1'}
                        >
                          {ord.order === 0 ? 'n=0' : idx === 0 ? `+${ord.order}` : `−${ord.order}`}
                        </text>
                      </g>
                    ))}
                  </g>
                )
              })}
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
