import { ZoomIn, ZoomOut } from 'lucide-react'
import { useState } from 'react'
import {
  wavelengthToCssColor,
  type GratingOpticsSolution,
} from '../physics/gratingModel'

interface ScreenPatternViewerProps {
  solution: GratingOpticsSolution
  selectedOrder: number
  onSelectOrder: (order: number) => void
}

type ZoomLevel = 1 | 2 | 4

export function ScreenPatternViewer({
  solution,
  selectedOrder,
  onSelectOrder,
}: ScreenPatternViewerProps) {
  const [zoom, setZoom] = useState<ZoomLevel>(1)
  const spotColor = wavelengthToCssColor(solution.wavelengthNm)

  // Half-width of visible screen ruler in cm
  const maxOrderDispCm = Math.max(
    25,
    ...solution.orders
      .filter((o) => o.isPossible && Number.isFinite(o.displacementExactCm))
      .map((o) => o.displacementExactCm),
  )
  const baseHalfCm = Math.ceil((maxOrderDispCm * 1.18) / 10) * 10
  const viewHalfCm = baseHalfCm / zoom

  // Center around 0 for 1x/2x, or pan gently to selected order at 4x
  const selObj = solution.selectedOrderResult
  const centerCm =
    zoom === 4 && selObj.isPossible && selObj.order > 0
      ? Math.min(baseHalfCm - viewHalfCm, Math.max(0, selObj.displacementExactCm))
      : 0

  const minCm = centerCm - viewHalfCm
  const maxCm = centerCm + viewHalfCm

  const width = 720
  const height = 148
  const padX = 28
  const spanW = width - padX * 2
  const mapX = (cm: number) => padX + ((cm - minCm) / (maxCm - minCm)) * spanW

  const tickStep = zoom === 4 ? 2 : zoom === 2 ? 5 : baseHalfCm > 45 ? 10 : 5
  const firstTick = Math.ceil(minCm / tickStep) * tickStep
  const ticks: number[] = []
  for (let t = firstTick; t <= maxCm + 0.001; t += tickStep) {
    ticks.push(Number(t.toFixed(1)))
  }

  return (
    <div className="rounded-xl border border-rule bg-panel shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-4 py-2.5">
        <div>
          <h2 className="text-sm font-bold text-ink">
            White Observation Screen &amp; Metric Scale
          </h2>
          <p className="text-[11px] text-ink-muted">
            Click any diffraction spot to inspect order n · Central max at x = 0.0 cm
          </p>
        </div>

        <div className="flex items-center gap-1" role="group" aria-label="Screen zoom level">
          {([1, 2, 4] as ZoomLevel[]).map((z) => (
            <button
              key={z}
              type="button"
              onClick={() => setZoom(z)}
              aria-pressed={zoom === z}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                zoom === z
                  ? 'bg-lab-primary text-white'
                  : 'bg-panel-subtle text-ink-muted hover:text-ink'
              }`}
            >
              {z === 1 ? <ZoomOut className="h-3 w-3" aria-hidden="true" /> : <ZoomIn className="h-3 w-3" aria-hidden="true" />}
              {z}×
            </button>
          ))}
        </div>
      </div>

      <div className="px-2 py-3 sm:px-4">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Front view of white diffraction screen at ${zoom}x zoom showing bright central and higher-order maxima along a centimetre scale.`}
        >
          <defs>
            <radialGradient id="spot-glow">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="30%" stopColor={spotColor} stopOpacity="0.98" />
              <stop offset="70%" stopColor={spotColor} stopOpacity="0.35" />
              <stop offset="100%" stopColor={spotColor} stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* White observation screen face */}
          <rect
            x={padX - 8}
            y="14"
            width={spanW + 16}
            height="84"
            rx="8"
            fill={solution.laserOn ? '#fafcfb' : '#dfe5e3'}
            stroke="#9fb0b8"
            strokeWidth="1.5"
          />

          {/* Center reference line x = 0 */}
          {minCm <= 0 && maxCm >= 0 && (
            <line
              x1={mapX(0)}
              y1="14"
              x2={mapX(0)}
              y2="98"
              stroke="#94a3b8"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          )}

          {/* Spots on the screen */}
          {solution.laserOn ? (
            solution.orders.map((ord) => {
              if (!ord.isPossible) return null
              const isSel = ord.order === selectedOrder
              const items =
                ord.order === 0
                  ? [{ xCm: 0, label: '0' }]
                  : [
                      { xCm: -ord.displacementExactCm, label: `−${ord.order}` },
                      { xCm: ord.displacementExactCm, label: `+${ord.order}` },
                    ]

              return items.map((item) => {
                if (item.xCm < minCm - 2 || item.xCm > maxCm + 2) return null
                const px = mapX(item.xCm)
                // Central maximum is brightest/largest; intensity gently tapers with higher order
                const rOuter = ord.order === 0 ? 18 : Math.max(9, 15 - ord.order * 1.6)
                const rCore = ord.order === 0 ? 5.5 : Math.max(3, 4.5 - ord.order * 0.4)
                return (
                  <g
                    key={`scr-${item.label}`}
                    onClick={() => onSelectOrder(ord.order)}
                    className="cursor-pointer"
                  >
                    <circle cx={px} cy="56" r={rOuter} fill="url(#spot-glow)" opacity={Math.max(0.45, 1 - ord.order * 0.14)} />
                    <circle
                      cx={px}
                      cy="56"
                      r={rCore}
                      fill={spotColor}
                      stroke={isSel ? '#0f172a' : 'transparent'}
                      strokeWidth={isSel ? 1.6 : 0}
                    />
                    {isSel && (
                      <circle cx={px} cy="56" r={rCore + 6} fill="none" stroke="#0f5c52" strokeWidth="1.4" strokeDasharray="3 2" />
                    )}
                    <text
                      x={px}
                      y="30"
                      textAnchor="middle"
                      fontSize="10"
                      fontFamily="monospace"
                      fontWeight={isSel ? '700' : '600'}
                      fill={isSel ? '#0f5c52' : '#4b5c63'}
                    >
                      n={item.label}
                    </text>
                    <text
                      x={px}
                      y="88"
                      textAnchor="middle"
                      fontSize="9"
                      fontFamily="monospace"
                      fill="#4b5c63"
                    >
                      {ord.order === 0 ? '0.0' : Math.abs(ord.meanDisplacementCm).toFixed(1)}
                    </text>
                  </g>
                )
              })
            })
          ) : (
            <text x={width / 2} y="60" textAnchor="middle" fontSize="13" fontWeight="600" fill="#5b6d75">
              Laser is OFF — Switch laser ON to observe diffraction maxima
            </text>
          )}

          {/* Metric Ruler Strip below screen */}
          <rect x={padX - 8} y="106" width={spanW + 16} height="28" rx="4" fill="#eef2f0" stroke="#b9c6c1" strokeWidth="1" />
          {ticks.map((t) => {
            const x = mapX(t)
            return (
              <g key={`rt-${t}`}>
                <line x1={x} y1="106" x2={x} y2="116" stroke="#334155" strokeWidth="1.2" />
                <text x={x} y="128" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#1e293b">
                  {t === 0 ? '0' : `${t > 0 ? '+' : ''}${t}`}
                </text>
              </g>
            )
          })}
          <text x={width - padX + 4} y="128" textAnchor="end" fontSize="8.5" fontFamily="monospace" fontWeight="700" fill="#0f5c52">
            cm
          </text>
        </svg>
      </div>
    </div>
  )
}
