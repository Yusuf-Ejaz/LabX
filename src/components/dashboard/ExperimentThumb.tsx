import type { ExperimentId } from '../../core/types/experiment'

interface ExperimentThumbProps {
  id: ExperimentId
  active?: boolean
}

export function ExperimentThumb({ id, active = false }: ExperimentThumbProps) {
  const stroke = active ? '#0f5c52' : '#53676e'
  const accent = active ? '#c23b2b' : '#7b8e94'
  const muted = active ? '#9fd0c7' : '#d2dbd7'

  return (
    <svg
      viewBox="0 0 120 64"
      className="h-14 w-full"
      fill="none"
      aria-hidden="true"
    >
      {id === 'newtons-rings' && (
        <g>
          <circle cx="60" cy="32" r="24" stroke={muted} strokeWidth="1.5" />
          <circle cx="60" cy="32" r="18" stroke={stroke} strokeWidth="1.5" />
          <circle cx="60" cy="32" r="12" stroke={stroke} strokeWidth="1.5" />
          <circle cx="60" cy="32" r="6.5" stroke={stroke} strokeWidth="1.5" />
          <circle cx="60" cy="32" r="2" fill={stroke} />
          <line x1="20" y1="32" x2="100" y2="32" stroke={muted} strokeDasharray="3 3" />
        </g>
      )}
      {id === 'optical-fibre-na' && (
        <g>
          <rect x="10" y="24" width="38" height="16" rx="2" stroke={stroke} strokeWidth="1.8" />
          <line x1="10" y1="29" x2="48" y2="29" stroke={muted} strokeWidth="1.2" />
          <line x1="10" y1="35" x2="48" y2="35" stroke={muted} strokeWidth="1.2" />
          <path d="M48 32 L102 12 L102 52 Z" fill={muted} fillOpacity="0.35" stroke={accent} strokeWidth="1.4" />
          <line x1="48" y1="32" x2="104" y2="32" stroke={stroke} strokeDasharray="3 3" />
          <line x1="102" y1="8" x2="102" y2="56" stroke={stroke} strokeWidth="2" />
        </g>
      )}
      {id === 'pn-junction-diode' && (
        <g>
          <line x1="10" y1="34" x2="44" y2="34" stroke={stroke} strokeWidth="2" />
          <polygon points="44,18 44,50 72,34" fill={active ? '#e6f2ef' : '#edf2f0'} stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <line x1="72" y1="18" x2="72" y2="50" stroke={accent} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="72" y1="34" x2="110" y2="34" stroke={stroke} strokeWidth="2" />
          <path d="M18 52 Q58 52 72 44 T96 14" stroke={accent} strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.65" />
        </g>
      )}
      {id === 'plancks-constant' && (
        <g>
          <circle cx="60" cy="34" r="19" stroke={stroke} strokeWidth="1.8" fill={active ? '#e6f2ef' : '#edf2f0'} fillOpacity="0.5" />
          <path d="M49 26 A13 13 0 0 0 49 42" stroke={stroke} strokeWidth="2.2" fill="none" />
          <line x1="70" y1="24" x2="70" y2="44" stroke={accent} strokeWidth="2.2" />
          <path d="M22 14 L38 26 M28 11 L43 22" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
          <line x1="38" y1="34" x2="48" y2="34" stroke={stroke} strokeWidth="1.6" />
          <line x1="70" y1="34" x2="96" y2="34" stroke={stroke} strokeWidth="1.6" />
        </g>
      )}
      {id === 'thermistor-characteristics' && (
        <g>
          <line x1="16" y1="34" x2="36" y2="34" stroke={stroke} strokeWidth="2" />
          <rect x="36" y="24" width="48" height="20" rx="2" stroke={stroke} strokeWidth="2" fill={active ? '#e6f2ef' : '#edf2f0'} />
          <line x1="84" y1="34" x2="104" y2="34" stroke={stroke} strokeWidth="2" />
          <path d="M32 50 L44 50 L78 14 L88 14" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
          <text x="60" y="38" textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="700" fill={stroke}>
            −t°
          </text>
        </g>
      )}
      {id === 'polarimeter-specific-rotation' && (
        <g>
          <ellipse cx="28" cy="32" rx="8" ry="18" stroke={stroke} strokeWidth="1.8" />
          <line x1="28" y1="14" x2="28" y2="50" stroke={accent} strokeWidth="1.5" />
          <rect x="44" y="24" width="32" height="16" rx="3" stroke={stroke} strokeWidth="1.6" fill={muted} fillOpacity="0.35" />
          <ellipse cx="92" cy="32" rx="8" ry="18" stroke={stroke} strokeWidth="1.8" />
          <line x1="85" y1="18" x2="99" y2="46" stroke={accent} strokeWidth="1.5" />
          <line x1="10" y1="32" x2="112" y2="32" stroke={muted} strokeDasharray="3 3" />
        </g>
      )}
      {id === 'semiconductor-energy-gap' && (
        <g>
          <rect x="24" y="12" width="72" height="13" rx="2" fill={muted} fillOpacity="0.5" stroke={stroke} strokeWidth="1.5" />
          <rect x="24" y="39" width="72" height="13" rx="2" fill={active ? '#e6f2ef' : '#edf2f0'} stroke={stroke} strokeWidth="1.5" />
          <line x1="60" y1="39" x2="60" y2="27" stroke={accent} strokeWidth="1.8" />
          <polygon points="56,30 60,25 64,30" fill={accent} />
          <text x="80" y="35" fontSize="10" fontFamily="monospace" fontWeight="700" fill={stroke}>
            Eg
          </text>
        </g>
      )}
      {id === 'laser-diffraction-grating' && (
        <g>
          <rect x="10" y="27" width="22" height="10" rx="1.5" stroke={stroke} strokeWidth="1.8" fill={accent} fillOpacity="0.2" />
          <line x1="32" y1="32" x2="54" y2="32" stroke={accent} strokeWidth="2" />
          <line x1="54" y1="12" x2="54" y2="52" stroke={stroke} strokeWidth="2.4" strokeDasharray="5 3" />
          <path d="M54 32 L102 12 M54 32 L102 22 M54 32 L102 32 M54 32 L102 42 M54 32 L102 52" stroke={accent} strokeWidth="1.3" opacity="0.8" />
          <line x1="102" y1="8" x2="102" y2="56" stroke={stroke} strokeWidth="2" />
        </g>
      )}
    </svg>
  )
}
