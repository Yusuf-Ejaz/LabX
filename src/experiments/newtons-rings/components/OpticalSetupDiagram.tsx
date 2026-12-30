import { useState } from 'react'
import { wavelengthToCssColor } from '../physics/ringsModel'

type OpticsComponentKey = 'source' | 'condenser' | 'glassplate' | 'lens' | 'microscope'

interface OpticalSetupDiagramProps {
  wavelengthNm: number
  radiusOfCurvatureCm: number
  microscopeOffsetMm: number
  airFilmThicknessNm: number
}

export function OpticalSetupDiagram({
  wavelengthNm,
  radiusOfCurvatureCm,
  microscopeOffsetMm,
  airFilmThicknessNm,
}: OpticalSetupDiagramProps) {
  const [selected, setSelected] = useState<OpticsComponentKey>('lens')
  const beamColor = wavelengthToCssColor(wavelengthNm)

  // Visually shift microscope barrel horizontally proportionally to crosswire offset
  const barrelShiftPx = Math.max(-22, Math.min(22, microscopeOffsetMm * 2.8))
  // Exaggerate curvature gently so students see steeper lens at smaller R
  const arcDepthPx = Math.max(8, Math.min(24, (1400 / Math.max(radiusOfCurvatureCm, 40))))

  const inspector: Record<OpticsComponentKey, { title: string; subtitle: string; detail: string; metric: string }> = {
    source: {
      title: 'Monochromatic Light Source',
      subtitle: 'Coherent narrow-band emitter',
      detail: 'Provides nearly single-wavelength illumination so concentric fringes remain sharp and high-contrast out to high ring orders.',
      metric: `λ = ${wavelengthNm.toFixed(1)} nm`,
    },
    condenser: {
      title: 'Collimating / Condensing Lens',
      subtitle: 'Produces near-parallel horizontal beam',
      detail: 'Ensures light strikes the 45° beam-splitter cleanly and illuminates the entire air film at nearly normal incidence.',
      metric: 'Normal incidence θ ≈ 0°',
    },
    glassplate: {
      title: '45° Inclined Semi-Silvered Glass Plate',
      subtitle: 'Beam splitter for vertical reflection',
      detail: 'Reflects horizontal light straight down onto the lens-plate assembly and transmits reflected interfering rays up into the microscope.',
      metric: 'Inclination = 45.0°',
    },
    lens: {
      title: 'Plano-Convex Lens on Optically Flat Plate',
      subtitle: 'Forms radially symmetric wedge air film',
      detail: 'Interference between rays reflected from the lower curved lens face and upper flat plate produces dark rings where 2t = nλ (with π shift).',
      metric: `R = ${radiusOfCurvatureCm.toFixed(1)} cm · t(x) ≈ ${airFilmThicknessNm.toFixed(0)} nm`,
    },
    microscope: {
      title: 'Travelling Microscope',
      subtitle: '50-division vernier · LC = 0.01 mm',
      detail: 'Translates horizontally on a precision micrometer rail so the vertical crosswire can align sequentially with left and right ring edges.',
      metric: `Offset Δx = ${microscopeOffsetMm >= 0 ? '+' : ''}${microscopeOffsetMm.toFixed(2)} mm`,
    },
  }

  const info = inspector[selected]

  return (
    <div className="rounded-xl border border-rule bg-panel shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full border border-black/20"
            style={{ backgroundColor: beamColor }}
            aria-hidden="true"
          />
          <h2 className="text-sm font-bold text-ink">Experimental Optical Setup</h2>
          <span className="rounded border border-rule bg-panel-subtle px-2 py-0.5 font-mono text-[11px] font-semibold text-ink-muted">
            Reflected Light · Air Film (µ = 1.000)
          </span>
        </div>
        <span className="font-mono text-[11px] text-ink-soft">Click any component to inspect</span>
      </div>

      <div className="bg-[#f6f8f7] px-2 py-2.5 sm:px-4">
        <svg
          viewBox="0 0 760 280"
          className="mx-auto h-auto w-full max-w-3xl select-none"
          role="img"
          aria-label={`Newton's rings optical bench schematic with ${wavelengthNm.toFixed(1)} nm light source, 45-degree glass plate, plano-convex lens of radius ${radiusOfCurvatureCm} cm, and travelling microscope.`}
        >
          <defs>
            <linearGradient id="optical-glass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#d9edf2" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#9fc4d1" stopOpacity="0.72" />
            </linearGradient>
            <filter id="beam-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Bench Base Surface */}
          <rect x="8" y="8" width="744" height="264" rx="12" fill="#f2f5f4" stroke="#d5ddd9" strokeWidth="1" />
          <rect x="34" y="232" width="692" height="18" rx="4" fill="#2a3842" />
          <rect x="34" y="232" width="692" height="4" rx="2" fill="#465865" />

          {/* Light Rays: Source -> Condenser -> 45° plate -> Lens -> Up to Microscope */}
          <g filter="url(#beam-glow)" opacity="0.65">
            {/* Horizontal beam */}
            <rect x="130" y="109" width="330" height="28" fill={beamColor} fillOpacity="0.32" />
            <line x1="130" y1="115" x2="458" y2="115" stroke={beamColor} strokeWidth="2" />
            <line x1="130" y1="123" x2="466" y2="123" stroke={beamColor} strokeWidth="2" />
            <line x1="130" y1="131" x2="474" y2="131" stroke={beamColor} strokeWidth="2" />

            {/* Reflected downward beam to lens */}
            <polygon points="452,112 480,140 480,208 452,208" fill={beamColor} fillOpacity="0.28" />
            <line x1="458" y1="115" x2="458" y2="207" stroke={beamColor} strokeWidth="1.8" />
            <line x1="466" y1="123" x2="466" y2="207" stroke={beamColor} strokeWidth="1.8" />
            <line x1="474" y1="131" x2="474" y2="207" stroke={beamColor} strokeWidth="1.8" />

            {/* Interfering upward reflected rays into microscope */}
            <line x1="458" y1="206" x2="458" y2="74" stroke={beamColor} strokeWidth="1.6" strokeDasharray="4 3" />
            <line x1="466" y1="206" x2="466" y2="74" stroke={beamColor} strokeWidth="1.6" strokeDasharray="4 3" />
            <line x1="474" y1="206" x2="474" y2="74" stroke={beamColor} strokeWidth="1.6" strokeDasharray="4 3" />
          </g>

          {/* 1. Monochromatic Lamp Source */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect monochromatic light source"
            onClick={() => setSelected('source')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('source')}
            className="cursor-pointer focus:outline-none"
          >
            <rect
              x="44"
              y="88"
              width="88"
              height="70"
              rx="8"
              fill="#1f2a33"
              stroke={selected === 'source' ? '#0f5c52' : '#3a4b58'}
              strokeWidth={selected === 'source' ? 3 : 1.5}
            />
            <rect x="64" y="158" width="48" height="74" fill="#3a4b58" />
            <circle cx="118" cy="123" r="14" fill={beamColor} opacity="0.92" stroke="#162127" strokeWidth="1.5" />
            <text x="78" y="114" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#d3dee3">
              SOURCE
            </text>
            <text x="78" y="131" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#d7f29e">
              {wavelengthNm.toFixed(0)}nm
            </text>
            <text x="88" y="79" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#162127">
              Lamp (λ)
            </text>
          </g>

          {/* 2. Collimating Lens */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect collimating lens"
            onClick={() => setSelected('condenser')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('condenser')}
            className="cursor-pointer focus:outline-none"
          >
            <ellipse
              cx="228"
              cy="123"
              rx="11"
              ry="34"
              fill="url(#optical-glass)"
              stroke={selected === 'condenser' ? '#0f5c52' : '#436978'}
              strokeWidth={selected === 'condenser' ? 3 : 1.8}
            />
            <rect x="223" y="157" width="10" height="75" fill="#4f6069" />
            <text x="228" y="79" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#162127">
              Condenser Lens
            </text>
          </g>

          {/* 3. 45-degree Glass Plate Beam Splitter */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect 45-degree glass plate"
            onClick={() => setSelected('glassplate')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('glassplate')}
            className="cursor-pointer focus:outline-none"
          >
            <line
              x1="434"
              y1="91"
              x2="498"
              y2="155"
              stroke={selected === 'glassplate' ? '#0f5c52' : '#3a6678'}
              strokeWidth={selected === 'glassplate' ? 8 : 6}
              strokeLinecap="round"
            />
            <line x1="434" y1="91" x2="498" y2="155" stroke="#d9f0f7" strokeWidth="2.5" strokeLinecap="round" />
            <text x="536" y="120" textAnchor="start" fontSize="10.5" fontWeight="700" fill="#162127">
              45° Glass Plate
            </text>
            <text x="536" y="133" textAnchor="start" fontSize="9.5" fontFamily="monospace" fill="#4b5c63">
              (Beam Splitter)
            </text>
          </g>

          {/* 4. Plano-Convex Lens + Flat Glass Plate + Air Wedge */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect plano-convex lens and flat glass plate"
            onClick={() => setSelected('lens')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('lens')}
            className="cursor-pointer focus:outline-none"
          >
            {/* Support block */}
            <rect x="380" y="218" width="172" height="14" rx="2" fill="#41525c" />
            {/* Optically flat glass plate */}
            <rect
              x="388"
              y="206"
              width="156"
              height="12"
              rx="1.5"
              fill="url(#optical-glass)"
              stroke={selected === 'lens' ? '#0f5c52' : '#3f6573'}
              strokeWidth={selected === 'lens' ? 2.5 : 1.5}
            />
            {/* Plano-convex lens resting tangent at x=466, y=206 */}
            <path
              d={`M 404 ${206 - arcDepthPx - 14} L 528 ${206 - arcDepthPx - 14} L 528 ${206 - arcDepthPx} Q 466 ${206 + arcDepthPx} 404 ${206 - arcDepthPx} Z`}
              fill="url(#optical-glass)"
              stroke={selected === 'lens' ? '#0f5c52' : '#3f6573'}
              strokeWidth={selected === 'lens' ? 2.5 : 1.6}
            />
            {/* Point of contact marker */}
            <circle cx="466" cy="206" r="2.8" fill="#c23b2b" />
            <text x="556" y="192" textAnchor="start" fontSize="10.5" fontWeight="700" fill="#162127">
              Plano-Convex Lens
            </text>
            <text x="556" y="205" textAnchor="start" fontSize="9.5" fontFamily="monospace" fill="#0f5c52">
              R = {radiusOfCurvatureCm.toFixed(0)} cm
            </text>
            <text x="556" y="220" textAnchor="start" fontSize="9.5" fontWeight="600" fill="#4b5c63">
              Flat Glass Plate (air film)
            </text>
          </g>

          {/* 5. Travelling Microscope */}
          <g
            role="button"
            tabIndex={0}
            aria-label="Inspect travelling microscope"
            onClick={() => setSelected('microscope')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('microscope')}
            transform={`translate(${barrelShiftPx}, 0)`}
            className="cursor-pointer focus:outline-none"
          >
            {/* Eyepiece */}
            <rect x="448" y="18" width="36" height="14" rx="2" fill="#162127" />
            {/* Main Tube */}
            <rect
              x="442"
              y="32"
              width="48"
              height="40"
              rx="4"
              fill="#27343e"
              stroke={selected === 'microscope' ? '#0f5c52' : '#435461'}
              strokeWidth={selected === 'microscope' ? 3 : 1.5}
            />
            {/* Objective nozzle */}
            <rect x="454" y="72" width="24" height="10" rx="2" fill="#162127" />
            <text x="466" y="55" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fontWeight="700" fill="#d7f29e">
              M
            </text>
            <text x="502" y="45" textAnchor="start" fontSize="10.5" fontWeight="700" fill="#162127">
              Travelling Microscope
            </text>
            <text x="502" y="58" textAnchor="start" fontSize="9.5" fontFamily="monospace" fill="#4b5c63">
              Δx = {microscopeOffsetMm >= 0 ? '+' : ''}{microscopeOffsetMm.toFixed(2)} mm
            </text>
          </g>

          {/* Horizontal translation rail guide */}
          <line x1="418" y1="36" x2="514" y2="36" stroke="#8fa0a8" strokeWidth="1" strokeDasharray="3 3" opacity="0.7" />
        </svg>
      </div>

      {/* Component Inspector Footer */}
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
