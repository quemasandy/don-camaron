import { useId } from 'react';

// Marcas de Don Camarón: pocas formas, un solo grosor de trazo y una sola tinta.
// Todas usan `color` (por defecto currentColor), así se imprimen en el cono de papel o la funda.

const BODY = 'M14 38 C 6 26, 12 10, 26 9 C 38 8, 45 18, 40 29';

/** El camarón geométrico: un arco grueso partido en segmentos y una cola en abanico. */
export function ShrimpMark({ color = 'currentColor', className, title }: { color?: string; className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <path d={BODY} fill="none" stroke={color} strokeWidth="9" strokeLinecap="round" strokeDasharray="10.5 3" />
      <path d="M13 36 L4 43 L6 31 Z" fill={color} strokeLinejoin="round" stroke={color} strokeWidth="2" />
      <path d="M41 29 Q 46 36 44 45" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/** El camarón con sombrero de paja toquilla: la versión ícono (app, favicon, sello de cera). */
export function HatMark({ color = 'currentColor', band, className, title }: { color?: string; band?: string; className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <path d="M12 41 C 5 30, 10 17, 22 15 C 33 13, 40 21, 37 31" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeDasharray="9.5 3" />
      <path d="M11 39 L3 45 L5 34 Z" fill={color} stroke={color} strokeWidth="2" strokeLinejoin="round" />
      {/* sombrero: ala ancha y copa con hendidura */}
      <path d="M17 13.5 Q 30 9 43 13.5 Q 30 16.5 17 13.5 Z" fill={color} stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <path d="M23 12.5 L24.5 4.5 Q 30 2 35.5 4.5 L37 12.5 Z" fill={color} />
      {band && <path d="M23.4 10 L36.6 10" stroke={band} strokeWidth="2.5" />}
    </svg>
  );
}

/** Dirección 1: wordmark condensado con el camarón geométrico. */
export function Wordmark({ color = 'currentColor', accent, tagline, className }: { color?: string; accent?: string; tagline?: string; className?: string }) {
  return (
    <svg viewBox={tagline ? '0 0 300 74' : '0 0 300 56'} className={className} role="img" aria-label={tagline ? `Don Camarón, ${tagline}` : 'Don Camarón'}>
      <svg x="0" y="4" width="48" height="48">
        <ShrimpMark color={accent ?? color} />
      </svg>
      <text x="56" y="46" fill={color} fontFamily="Anton, 'Arial Narrow', sans-serif" fontSize="44" letterSpacing="1">
        DON CAMARÓN
      </text>
      {tagline && (
        <text x="58" y="68" fill={accent ?? color} fontFamily="Figtree, system-ui, sans-serif" fontWeight="800" fontSize="13" letterSpacing="3.2">
          {tagline.toUpperCase()}
        </text>
      )}
    </svg>
  );
}

/**
 * Dirección 2: letrero de muelle / ticket. Una placa con esquinas caladas y el texto calado,
 * así en una tinta el texto queda del color del papel.
 */
export function TicketMark({ ink = '#D42A1F', tagline = 'Camaronería ecuatoriana', className }: { ink?: string; tagline?: string; className?: string }) {
  const id = `t${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <svg viewBox="0 0 260 120" className={className} role="img" aria-label={`Don Camarón, ${tagline}`}>
      <defs>
        <mask id={id}>
          <rect width="260" height="120" fill="#000" />
          {/* placa con esquinas en cuarto de círculo, como un boleto */}
          <path d="M14 4 H246 A10 10 0 0 0 256 14 V106 A10 10 0 0 0 246 116 H14 A10 10 0 0 0 4 106 V14 A10 10 0 0 0 14 4 Z" fill="#fff" />
          <path d="M18 14 H242 V106 H18 Z" fill="none" stroke="#000" strokeWidth="2" strokeDasharray="6 4" />
          <svg x="22" y="24" width="52" height="52">
            <ShrimpMark color="#000" />
          </svg>
          <text x="82" y="68" fill="#000" fontFamily="Anton, 'Arial Narrow', sans-serif" fontSize="40" letterSpacing="1">
            DON CAMARÓN
          </text>
          <text x="130" y="96" fill="#000" textAnchor="middle" fontFamily="Figtree, system-ui, sans-serif" fontWeight="800" fontSize="12" letterSpacing="3">
            {tagline.toUpperCase()}
          </text>
        </mask>
      </defs>
      <rect width="260" height="120" fill={ink} mask={`url(#${id})`} />
    </svg>
  );
}
