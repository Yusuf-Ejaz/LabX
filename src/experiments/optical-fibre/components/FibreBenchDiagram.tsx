import { useState } from 'react'
import { LASER_PRESETS } from '../physics/fibrePresets'
import {
  degToRad,
  traceCoreRay,
  type FibreOpticsSolution,
  type FibreParams,
} from '../physics/fibreModel'

type ComponentKey = 'laser' | 'cone' | 'fibre' | 'output' | 'screen'

interface FibreBenchDiagramProps {
  params: FibreParams
  solution: FibreOpticsSolution
}

export function FibreBenchDiagram({ params, solution }: FibreBenchDiagramProps) {
  const [selected, setSelected] = useState<ComponentKey>('fibre')

  const laserPreset =
    LASER_PRESETS.find((l) => Math.abs(l.wavelengthNm - params.wavelengthNm) < 1) ??
    LASER_PRESETS[0]
  const beamColor = laserPreset.colorHex

  // Key bench X/Y coordinates (viewBox 0..780 x 0..340)
  const axisY = 165
  const fibreStartX = 205
  const fibreLength = 250
  const fibreEndX = fibreStartX + fibreLength // 455
  const coreHalfH = 22
  const cladHalfH = 38

  // Input acceptance cone geometry (projected left from fibreStartX)
  const coneLen = 84
  const visualThetaA = Math.min(48, solution.acceptanceAngleDeg)
  const coneHalfH = Math.tan(degToRad(visualThetaA)) * coneLen

  // Launched laser ray entering fibreStartX at params.launchAngleDeg
  const launchAngle = Math.min(48, Math.max(0, Math.abs(params.launchAngleDeg)))
  const rayStartX = fibreStartX - 100
  const rayStartY = axisY + Math.tan(degToRad(launchAngle)) * 100

  // Trace internal ray inside fibre core
  const rayTrace = traceCoreRay(
    fibreLength,
    coreHalfH,
    Math.max(1, solution.coreRefractionAngleDeg),
    1,
  )
  const corePathD = rayTrace.points
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${(fibreStartX + pt.x).toFixed(1)} ${(axisY + pt.y).toFixed(1)}`)
    .join(' ')

  // If leaky (exceeds acceptance angle), draw escaped refracted segment after first cladding hit
  const firstHit = rayTrace.points[1]
  const showLeakyExit = !solution.isTotalInternalReflection && firstHit && firstHit.x < fibreLength

  // Output screen X scales smoothly with screenDistanceMm (10..60 mm)
  const screenX = fibreEndX + 65 + ((params.screenDistanceMm - 10) / 50) * 145
  const distToScreenPx = screenX - fibreEndX
  const maxSpotHalfH = 98
  const rawSpotHalfH = Math.tan(degToRad(visualThetaA)) * distToScreenPx
  const spotHalfH = Math.min(maxSpotHalfH, Math.max(8, rawSpotHalfH))

  const inspector: Record<ComponentKey, { title: string; subtitle: string; detail: string; metric: string }> = {
    laser: {
      title: `${laserPreset.name} (${params.wavelengthNm} nm)`,
      subtitle: 'Coherent collimated input beam',
      detail: 'Adjust launch angle θ_in to test which rays lie inside the acceptance cone and satisfy total internal reflection.',
      metric: `θ_in = ${params.launchAngleDeg.toFixed(1)}° (${solution.isTotalInternalReflection ? 'Guided' : 'Leaky'})`,
    },
    cone: {
      title: 'Input Acceptance Cone',
      subtitle: 'Boundary of guided launch angles in air',
      detail: 'Any ray launched within ±θₐ refracts into the core and strikes the cladding at ϕ ≥ θ_c, undergoing lossless TIR.',
      metric: `θₐ = ${solution.acceptanceAngleDeg.toFixed(2)}° · 2θₐ = ${solution.fullConeAngleDeg.toFixed(1)}°`,
    },
    fibre: {
      title: 'Step-Index Optical Fibre',
      subtitle: `Core n₁ = ${solution.coreIndex.toFixed(3)} · Cladding n₂ = ${solution.claddingIndex.toFixed(3)}`,
      detail: 'Higher refractive index core surrounded by lower index cladding traps light via total internal reflection (n₁ > n₂).',
      metric: `NA = √(n₁²−n₂²) = ${solution.numericalAperture.toFixed(3)} · θc = ${solution.criticalAngleDeg.toFixed(2)}°`,
    },
    output: {
      title: 'Output Divergence Cone',
      subtitle: 'Far-field radiation pattern leaving fibre face',
      detail: 'Guided modes emerge symmetrically into air within the same half-angle θₐ, producing a circular bright spot on the screen.',
      metric: `Δ = ${(solution.fractionalIndexDelta * 100).toFixed(2)}%`,
    },
    screen: {
      title: 'Circular Target Screen & Steel Rule',
      subtitle: 'Ruler least count: ±0.5 mm (L and D)',
      detail: 'Slide distance L to expand spot diameter D, then record the quantized reading to compute NA = D / √(D² + 4L²).',
      metric: `L = ${solution.screenDistanceReadingMm.toFixed(1)} mm · D = ${solution.spotDiameterReadingMm.toFixed(1)} mm`,
    },
  }

  const info = inspector[selected]

  return (
    <div className="rounded-xl border border-rule bg-panel shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: beamColor }}
            aria-hidden="true"
          />
          <h2 className="text-sm font-bold text-ink">
            Interactive Optical Fibre Bench &amp; Ray Propagation
          </h2>
          <span
            className={`rounded px-2 py-0.5 font-mono text-[11px] font-bold ${
              solution.isTotalInternalReflection
                ? 'bg-emerald-50 text-status-ok border border-emerald-200'
                : 'bg-amber-50 text-status-warn border border-amber-200'
            }`}
          >
            {solution.isTotalInternalReflection ? 'TIR GUIDED' : 'LEAKY RAY'}
          </span>
        </div>
        <span className="font-mono text-[11px] text-ink-soft">
          Click any stage to inspect
        </span>
      </div>

      <div className="bg-[#12191e] px-2 py-3 sm:px-4">
        <svg
          viewBox="0 0 780 335"
          className="mx-auto h-auto w-full select-none"
          role="img"
          aria-label={`Optical fibre ray diagram. Core n1=${solution.coreIndex.toFixed(3)}, cladding n2=${solution.claddingIndex.toFixed(3)}, NA=${solution.numericalAperture.toFixed(3)}, acceptance angle ${solution.acceptanceAngleDeg.toFixed(1)} degrees. Launch ray is ${solution.isTotalInternalReflection ? 'guided by TIR' : 'leaky'}.`}
        >
          <defs>
            <linearGradient id="clad-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#355166" />
              <stop offset="100%" stopColor="#203240" />
            </linearGradient>
            <linearGradient id="core-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#94cbd9" stopOpacity="0.34" />
              <stop offset="50%" stopColor="#e2f6fa" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#94cbd9" stopOpacity="0.34" />
            </linearGradient>
            <linearGradient id="output-cone-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={beamColor} stopOpacity="0.65" />
              <stop offset="100%" stopColor={beamColor} stopOpacity="0.16" />
            </linearGradient>
          </defs>

          {/* Subtle optical breadboard base */}
          <rect x="6" y="6" width="768" height="323" rx="12" fill="#162026" stroke="#2c3b46" strokeWidth="1" />
          <rect x="28" y="290" width="724" height="16" rx="4" fill="#273540" />

          {/* Optical Axis */}
          <line
            x1="40"
            y1={axisY}
            x2={screenX + 18}
            y2={axisY}
            stroke="#5a6f7d"
            strokeWidth="1"
            strokeDasharray="6 5"
          />

          {/* 1. INPUT ACCEPTANCE CONE */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect input acceptance cone"
            onClick={() => setSelected('cone')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('cone')}
            className="cursor-pointer focus:outline-none"
          >
            <polygon
              points={`${fibreStartX},${axisY} ${fibreStartX - coneLen},${Math.max(40, axisY - coneHalfH)} ${fibreStartX - coneLen},${Math.min(282, axisY + coneHalfH)}`}
              fill={beamColor}
              fillOpacity="0.12"
              stroke={selected === 'cone' ? '#38bdf8' : beamColor}
              strokeWidth={selected === 'cone' ? 2 : 1.1}
              strokeDasharray="4 3"
            />
            <text
              x={fibreStartX - coneLen / 2 - 4}
              y={Math.max(32, axisY - coneHalfH - 8)}
              textAnchor="middle"
              fontSize="10"
              fontFamily="monospace"
              fontWeight="700"
              fill="#cbd5e1"
            >
              θₐ = {solution.acceptanceAngleDeg.toFixed(1)}°
            </text>
          </g>

          {/* 2. LASER SOURCE & LAUNCHED INPUT RAY */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect laser diode source"
            onClick={() => setSelected('laser')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('laser')}
            className="cursor-pointer focus:outline-none"
          >
            <line
              x1={rayStartX}
              y1={Math.min(280, Math.max(40, rayStartY))}
              x2={fibreStartX}
              y2={axisY}
              stroke={beamColor}
              strokeWidth="2.4"
            />
            <g
              transform={`translate(${rayStartX}, ${Math.min(280, Math.max(40, rayStartY))}) rotate(${-launchAngle})`}
            >
              <rect
                x="-46"
                y="-14"
                width="48"
                height="28"
                rx="4"
                fill="#222e38"
                stroke={selected === 'laser' ? '#0f5c52' : '#4a5f6d'}
                strokeWidth={selected === 'laser' ? 2.5 : 1.5}
              />
              <circle cx="0" cy="0" r="4" fill={beamColor} />
              <text x="-23" y="4" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fontWeight="700" fill="#d7f29e">
                LASER
              </text>
            </g>
            <text x="64" y="34" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#e2e8f0">
              θ_in = {params.launchAngleDeg.toFixed(1)}°
            </text>
          </g>

          {/* 3. STEP-INDEX OPTICAL FIBRE */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect step-index optical fibre"
            onClick={() => setSelected('fibre')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('fibre')}
            className="cursor-pointer focus:outline-none"
          >
            {/* Outer Cladding */}
            <rect
              x={fibreStartX}
              y={axisY - cladHalfH}
              width={fibreLength}
              height={cladHalfH * 2}
              rx="2"
              fill="url(#clad-grad)"
              stroke={selected === 'fibre' ? '#38bdf8' : '#648194'}
              strokeWidth={selected === 'fibre' ? 2.5 : 1.4}
            />
            {/* Inner Core */}
            <rect
              x={fibreStartX}
              y={axisY - coreHalfH}
              width={fibreLength}
              height={coreHalfH * 2}
              fill="url(#core-grad)"
              stroke="#b6e3ee"
              strokeWidth="1"
            />
            {/* Labels */}
            <text x={fibreStartX + fibreLength / 2} y={axisY - cladHalfH - 12} textAnchor="middle" fontSize="11" fontWeight="700" fill="#e2e8f0">
              Step-Index Optical Fibre
            </text>
            <text x={fibreStartX + fibreLength / 2} y={axisY - coreHalfH - 4} textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#b7d2e0">
              Cladding n₂ = {solution.claddingIndex.toFixed(3)}
            </text>
            <text x={fibreStartX + fibreLength / 2} y={axisY + cladHalfH + 16} textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#7dd3fc">
              Core n₁ = {solution.coreIndex.toFixed(3)} · θc = {solution.criticalAngleDeg.toFixed(1)}°
            </text>

            {/* Traced Ray inside Core */}
            {solution.isTotalInternalReflection ? (
              <path
                d={corePathD}
                fill="none"
                stroke={beamColor}
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
            ) : (
              <>
                <line
                  x1={fibreStartX}
                  y1={axisY}
                  x2={fibreStartX + (firstHit?.x ?? 40)}
                  y2={axisY + (firstHit?.y ?? -coreHalfH)}
                  stroke={beamColor}
                  strokeWidth="2.4"
                />
                {showLeakyExit && (
                  <>
                    {/* Weak reflected internal ray */}
                    <path
                      d={corePathD}
                      fill="none"
                      stroke={beamColor}
                      strokeWidth="1.2"
                      strokeDasharray="4 4"
                      opacity="0.45"
                    />
                    {/* Escaped leaky ray refracting out of cladding */}
                    <line
                      x1={fibreStartX + firstHit.x}
                      y1={axisY + firstHit.y}
                      x2={fibreStartX + firstHit.x + 56}
                      y2={axisY + firstHit.y - 46}
                      stroke="#fbbf24"
                      strokeWidth="2.2"
                      strokeDasharray="5 3"
                    />
                    <text
                      x={fibreStartX + firstHit.x + 60}
                      y={axisY + firstHit.y - 50}
                      fontSize="9.5"
                      fontFamily="monospace"
                      fontWeight="700"
                      fill="#fbbf24"
                    >
                      ϕ={solution.boundaryIncidenceDeg.toFixed(1)}° &lt; θc (Lost!)
                    </text>
                  </>
                )}
              </>
            )}

            {/* Fibre support mounts */}
            <rect x={fibreStartX + 18} y={axisY + cladHalfH} width="18" height={290 - (axisY + cladHalfH)} fill="#3b4d5a" />
            <rect x={fibreEndX - 36} y={axisY + cladHalfH} width="18" height={290 - (axisY + cladHalfH)} fill="#3b4d5a" />
          </g>

          {/* 4. OUTPUT DIVERGENCE CONE */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect output divergence cone"
            onClick={() => setSelected('output')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('output')}
            className="cursor-pointer focus:outline-none"
          >
            <polygon
              points={`${fibreEndX},${axisY} ${screenX},${axisY - spotHalfH} ${screenX},${axisY + spotHalfH}`}
              fill="url(#output-cone-grad)"
              stroke={selected === 'output' ? '#38bdf8' : beamColor}
              strokeWidth={selected === 'output' ? 2 : 1.3}
              opacity={solution.isTotalInternalReflection ? 1 : 0.45}
            />
            <text
              x={fibreEndX + distToScreenPx * 0.5}
              y={axisY - spotHalfH * 0.52 - 8}
              textAnchor="middle"
              fontSize="9.5"
              fontFamily="monospace"
              fontWeight="700"
              fill="#e2e8f0"
            >
              2θₐ = {solution.fullConeAngleDeg.toFixed(1)}°
            </text>
          </g>

          {/* 5. TARGET SCREEN + DISTANCE L & DIAMETER D ANNOTATIONS */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect circular target screen"
            onClick={() => setSelected('screen')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('screen')}
            className="cursor-pointer focus:outline-none"
          >
            <rect
              x={screenX}
              y={52}
              width="12"
              height="226"
              rx="2"
              fill="#e6ece9"
              stroke={selected === 'screen' ? '#0f5c52' : '#7b8f9c'}
              strokeWidth={selected === 'screen' ? 3 : 1.5}
            />
            {/* Glowing spot projection on screen */}
            <rect
              x={screenX - 2}
              y={axisY - spotHalfH}
              width="5"
              height={spotHalfH * 2}
              rx="2"
              fill={beamColor}
              opacity={solution.isTotalInternalReflection ? 0.95 : 0.45}
            />
            <rect x={screenX - 2} y={278} width="16" height="12" fill="#465865" />

            {/* Diameter D bracket */}
            <line x1={screenX + 22} y1={axisY - spotHalfH} x2={screenX + 22} y2={axisY + spotHalfH} stroke="#d7f29e" strokeWidth="1.5" />
            <line x1={screenX + 16} y1={axisY - spotHalfH} x2={screenX + 28} y2={axisY - spotHalfH} stroke="#d7f29e" strokeWidth="1.5" />
            <line x1={screenX + 16} y1={axisY + spotHalfH} x2={screenX + 28} y2={axisY + spotHalfH} stroke="#d7f29e" strokeWidth="1.5" />
            <text x={screenX + 32} y={axisY + 4} fontSize="10" fontFamily="monospace" fontWeight="700" fill="#d7f29e">
              D={solution.spotDiameterReadingMm.toFixed(1)}mm
            </text>

            {/* Distance L bracket */}
            <line x1={fibreEndX} y1="274" x2={screenX} y2="274" stroke="#93c5fd" strokeWidth="1.5" />
            <line x1={fibreEndX} y1="268" x2={fibreEndX} y2="280" stroke="#93c5fd" strokeWidth="1.5" />
            <line x1={screenX} y1="268" x2={screenX} y2="280" stroke="#93c5fd" strokeWidth="1.5" />
            <text
              x={(fibreEndX + screenX) / 2}
              y="266"
              textAnchor="middle"
              fontSize="10"
              fontFamily="monospace"
              fontWeight="700"
              fill="#93c5fd"
            >
              L = {solution.screenDistanceReadingMm.toFixed(1)} mm
            </text>
          </g>
        </svg>
      </div>

      {/* Component Inspector Strip */}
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
    </div>
  )
}
