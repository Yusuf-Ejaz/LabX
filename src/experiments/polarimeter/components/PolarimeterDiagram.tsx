import { useState } from 'react'
import type { PolarimeterSolution } from '../physics/polarimeterModel'
import { POLARIMETER_SPEC } from '../physics/polarimeterPresets'

type PolarimeterPartKey = 'lamp' | 'polarizer' | 'halfshade' | 'tube' | 'analyzer' | 'eyepiece'

interface PolarimeterDiagramProps {
  solution: PolarimeterSolution
  solutionLabel: string
  compact?: boolean
}

function sodiumShade(intensity: number): string {
  // Smooth mapping from deep dark sodium amber-black to bright sodium yellow
  const norm = Math.max(0, Math.min(1, intensity))
  const lit = 0.08 + Math.pow(norm, 0.45) * 0.92
  const r = Math.round(lit * 255)
  const g = Math.round(lit * 204)
  const b = Math.round(lit * 52)
  return `rgb(${r}, ${g}, ${b})`
}

export function PolarimeterDiagram({
  solution,
  solutionLabel,
  compact = false,
}: PolarimeterDiagramProps) {
  const [selected, setSelected] = useState<PolarimeterPartKey>('tube')

  const leftColor = sodiumShade(solution.leftHalfIntensity)
  const rightColor = sodiumShade(solution.rightHalfIntensity)
  const concFrac = Math.min(1, solution.concentrationGPerCm3 / 0.3)

  const inspector: Record<
    PolarimeterPartKey,
    { title: string; subtitle: string; detail: string; metric: string }
  > = {
    lamp: {
      title: 'Sodium Vapour Lamp (D-Line)',
      subtitle: `Monochromatic λ = ${POLARIMETER_SPEC.wavelengthNm} nm`,
      detail:
        'Specific rotation depends strongly on wavelength (rotatory dispersion), so a monochromatic sodium source is essential.',
      metric: `λ = ${POLARIMETER_SPEC.wavelengthNm} nm`,
    },
    polarizer: {
      title: 'Polarizer (Nicol Prism)',
      subtitle: 'Produces plane-polarized light',
      detail: 'Converts unpolarized sodium light into linearly polarized light oscillating in a single vertical plane.',
      metric: 'Linear Polarization',
    },
    halfshade: {
      title: 'Laurent Half-Shade Device',
      subtitle: `Half-shade angle δ = ${POLARIMETER_SPEC.halfShadeAngleDeg}°`,
      detail:
        'A semicircular half-wave quartz plate covers half the beam, creating two slightly different polarization planes so the eye detects exact equal darkness sensitively.',
      metric: solution.isMatched ? 'EQUAL DARKNESS ✓' : `Δ = ${solution.matchErrorDeg.toFixed(1)}°`,
    },
    tube: {
      title: `Polarimeter Glass Tube (${solutionLabel})`,
      subtitle: `Length l = ${solution.tubeLengthCm.toFixed(1)} cm = ${solution.tubeLengthDm.toFixed(2)} dm`,
      detail:
        'Contains the optically active solution free of air bubbles. Chiral sugar molecules rotate the polarization plane by θ = S · l · c.',
      metric: `θ = ${solution.rotationExactDeg >= 0 ? '+' : ''}${solution.rotationExactDeg.toFixed(2)}°`,
    },
    analyzer: {
      title: 'Rotating Analyzer & Vernier Circular Scale',
      subtitle: `Least count = ${POLARIMETER_SPEC.scaleResolutionDeg}° (6′)`,
      detail: 'Rotated until both halves of the field of view appear equally dark. Subtract distilled water zero reading θ₀ from solution reading θ_s.',
      metric: `φ = ${solution.analyzerAngleDeg.toFixed(1)}°`,
    },
    eyepiece: {
      title: 'Observing Telescope Eyepiece',
      subtitle: 'Split-circle visual match',
      detail: 'Focus sharply on the vertical dividing line between the two halves before rotating the analyzer for equal darkness.',
      metric: `Match @ ${solution.expectedMatchAngleDeg.toFixed(1)}°`,
    },
  }

  const info = inspector[selected]

  return (
    <div className="rounded-xl border border-rule bg-panel shadow-xs">
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full ${solution.isMatched ? 'bg-emerald-500' : 'bg-amber-500'}`}
              aria-hidden="true"
            />
            <h2 className="text-sm font-bold text-ink">
              Laurent Half-Shade Polarimeter &amp; Eyepiece View
            </h2>
            <span
              className={`rounded border px-2 py-0.5 font-mono text-[11px] font-bold ${
                solution.isMatched
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-amber-200 bg-amber-50 text-amber-800'
              }`}
            >
              {solution.isMatched ? 'MATCHED (EQUAL DARK)' : 'ADJUST ANALYZER'}
            </span>
          </div>
          <span className="font-mono text-[11px] text-ink-soft">
            Click components to inspect
          </span>
        </div>
      )}

      <div className="bg-[#f4f7f5] px-2 py-3 sm:px-4">
        <svg
          viewBox="0 0 760 280"
          className="mx-auto h-auto w-full max-w-3xl select-none"
          role="img"
          aria-label={`Laurent half-shade polarimeter optical bench with ${solutionLabel} at concentration ${solution.concentrationGPerCm3.toFixed(2)} grams per cubic centimeter in a ${solution.tubeLengthDm.toFixed(2)} decimeter tube, analyzer at ${solution.analyzerAngleDeg.toFixed(1)} degrees.`}
        >
          <rect x="6" y="6" width="748" height="268" rx="12" fill="#18232b" stroke="#2d3e4a" strokeWidth="1" />

          {/* Optical Axis */}
          <line x1="60" y1="145" x2="545" y2="145" stroke="#fbbf24" strokeWidth="2.5" strokeDasharray="6 4" opacity="0.6" />
          {/* Optical Bench Rail */}
          <rect x="30" y="218" width="510" height="12" rx="3" fill="#3a4b56" />

          {/* 1. Sodium Lamp */}
          <g role="button" tabIndex={0} aria-label="Inspect sodium vapour lamp" onClick={() => setSelected('lamp')} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('lamp')} className="cursor-pointer">
            <rect x="38" y="102" width="56" height="86" rx="8" fill="#26333d" stroke={selected === 'lamp' ? '#14b8a6' : '#64748b'} strokeWidth={selected === 'lamp' ? 2.5 : 1.5} />
            <circle cx="80" cy="145" r="14" fill="#fbbf24" />
            <rect x="60" y="188" width="12" height="30" fill="#475569" />
            <text x="66" y="88" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#fbbf24">Na Lamp</text>
            <text x="66" y="246" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="#cbd5e1">589.3 nm</text>
          </g>

          {/* Beam segment lamp -> polarizer */}
          <line x1="94" y1="145" x2="144" y2="145" stroke="#fbbf24" strokeWidth="8" opacity="0.38" />

          {/* 2. Polarizer */}
          <g role="button" tabIndex={0} aria-label="Inspect polarizer Nicol prism" onClick={() => setSelected('polarizer')} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('polarizer')} className="cursor-pointer">
            <rect x="142" y="108" width="18" height="74" rx="3" fill="#38bdf8" fillOpacity="0.35" stroke={selected === 'polarizer' ? '#14b8a6' : '#7dd3fc'} strokeWidth={selected === 'polarizer' ? 2.5 : 1.6} />
            <rect x="148" y="182" width="6" height="36" fill="#475569" />
            <text x="151" y="96" textAnchor="middle" fontSize="9" fontWeight="700" fill="#bae6fd">Polarizer</text>
          </g>

          {/* 3. Half-Shade Plate */}
          <g role="button" tabIndex={0} aria-label="Inspect Laurent half-shade plate" onClick={() => setSelected('halfshade')} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('halfshade')} className="cursor-pointer">
            <rect x="184" y="114" width="12" height="62" rx="2" fill="#e2e8f0" fillOpacity="0.55" stroke={selected === 'halfshade' ? '#14b8a6' : '#cbd5e1'} strokeWidth={selected === 'halfshade' ? 2.5 : 1.5} />
            <line x1="190" y1="114" x2="190" y2="145" stroke="#fbbf24" strokeWidth="2.5" />
            <rect x="187" y="176" width="6" height="42" fill="#475569" />
            <text x="190" y="246" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="#cbd5e1">Half-Shade</text>
          </g>

          {/* 4. Glass Tube with Optically Active Solution */}
          <g role="button" tabIndex={0} aria-label="Inspect polarimeter glass tube" onClick={() => setSelected('tube')} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('tube')} className="cursor-pointer">
            <rect x="220" y="122" width="176" height="46" rx="8" fill={`rgba(253, 224, 71, ${0.12 + concFrac * 0.25})`} stroke={selected === 'tube' ? '#14b8a6' : '#94a3b8'} strokeWidth={selected === 'tube' ? 3 : 1.8} />
            <rect x="218" y="118" width="12" height="54" rx="2" fill="#475569" />
            <rect x="386" y="118" width="12" height="54" rx="2" fill="#475569" />
            <rect x="242" y="168" width="10" height="50" fill="#475569" />
            <rect x="364" y="168" width="10" height="50" fill="#475569" />
            <text x="308" y="142" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="700" fill="#fef08a">
              {solutionLabel} · {solution.concentrationGPerCm3.toFixed(2)} g/cm³
            </text>
            <text x="308" y="156" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="#cbd5e1">
              l = {solution.tubeLengthDm.toFixed(2)} dm ({solution.tubeLengthCm.toFixed(0)} cm)
            </text>
            <text x="308" y="106" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#e2e8f0">
              Polarimeter Tube (θ = {solution.rotationExactDeg >= 0 ? '+' : ''}{solution.rotationExactDeg.toFixed(2)}°)
            </text>
          </g>

          {/* 5. Rotating Analyzer & Circular Scale */}
          <g role="button" tabIndex={0} aria-label="Inspect rotating analyzer scale" onClick={() => setSelected('analyzer')} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('analyzer')} className="cursor-pointer">
            <circle cx="446" cy="145" r="36" fill="#0f172a" stroke={selected === 'analyzer' ? '#14b8a6' : '#94a3b8'} strokeWidth={selected === 'analyzer' ? 3 : 2} />
            <circle cx="446" cy="145" r="24" fill="#fbbf24" fillOpacity="0.18" stroke="#fbbf24" strokeWidth="1" />
            {/* Rotating indicator needle */}
            <line
              x1="446"
              y1="145"
              x2={446 + 29 * Math.sin((solution.analyzerAngleDeg * Math.PI) / 180)}
              y2={145 - 29 * Math.cos((solution.analyzerAngleDeg * Math.PI) / 180)}
              stroke="#14b8a6"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <rect x="442" y="181" width="8" height="37" fill="#475569" />
            <text x="446" y="96" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#5eead4">
              Analyzer ({solution.analyzerAngleDeg.toFixed(1)}°)
            </text>
            <text x="446" y="246" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="#cbd5e1">LC 0.1°</text>
          </g>

          {/* 6. Eyepiece */}
          <g role="button" tabIndex={0} aria-label="Inspect observing eyepiece" onClick={() => setSelected('eyepiece')} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('eyepiece')} className="cursor-pointer">
            <rect x="496" y="132" width="38" height="26" rx="4" fill="#334155" stroke={selected === 'eyepiece' ? '#14b8a6' : '#64748b'} strokeWidth="1.6" />
            <rect x="512" y="158" width="6" height="60" fill="#475569" />
            <text x="515" y="122" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#cbd5e1">Eye</text>
          </g>

          {/* LIVE SPLIT-CIRCLE HALF-SHADE EYEPIECE VIEW */}
          <g transform="translate(646, 134)">
            <text x="0" y="-82" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill="#e2e8f0">
              HALF-SHADE FIELD OF VIEW
            </text>
            <circle cx="0" cy="0" r="68" fill="#0b1115" stroke={solution.isMatched ? '#10b981' : '#64748b'} strokeWidth="3.5" />
            {/* Left semicircle */}
            <path d="M 0 -62 A 62 62 0 0 0 0 62 Z" fill={leftColor} />
            {/* Right semicircle */}
            <path d="M 0 -62 A 62 62 0 0 1 0 62 Z" fill={rightColor} />
            {/* Sharp vertical dividing line */}
            <line x1="0" y1="-62" x2="0" y2="62" stroke="#0b1115" strokeWidth="1.2" opacity="0.65" />
            <text x="-31" y="88" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#cbd5e1">
              I₁={(solution.leftHalfIntensity * 100).toFixed(1)}%
            </text>
            <text x="31" y="88" textAnchor="middle" fontSize="9" fontFamily="monospace" fill="#cbd5e1">
              I₂={(solution.rightHalfIntensity * 100).toFixed(1)}%
            </text>
            <text x="0" y="106" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="700" fill={solution.isMatched ? '#34d399' : '#fbbf24'}>
              {solution.isMatched ? 'Equal Darkness Matched!' : `Offset: ${solution.matchErrorDeg >= 0 ? '+' : ''}${solution.matchErrorDeg.toFixed(1)}°`}
            </text>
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
