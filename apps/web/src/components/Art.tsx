import type { Product } from '@don-camaron/shared';

// Ilustraciones propias en SVG: no hay fotos todavía, y así la página pesa poco.

const CRUST = '#E39A35';
const CRUST_DARK = '#B8661C';
const TAIL = '#FF5A3C';

/** Un camarón brosterizado: cuerpo curvo empanizado y cola coral. */
function Shrimp({ x, y, r = 0, s = 1 }: { x: number; y: number; r?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d="M-4 10 L-17 2 L-15 18 Z" fill={TAIL} stroke="#C93A20" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M-6 8 C 0 -16, 34 -20, 38 4" fill="none" stroke={CRUST_DARK} strokeWidth="17" strokeLinecap="round" />
      <path d="M-6 8 C 0 -16, 34 -20, 38 4" fill="none" stroke={CRUST} strokeWidth="13" strokeLinecap="round" />
      <path d="M2 -2 C 8 -10, 24 -12, 32 -2" fill="none" stroke="#F6C46A" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 5" />
    </g>
  );
}

const PILE: Array<[number, number, number]> = [
  [62, 92, -20], [104, 84, 10], [146, 92, 25], [84, 74, -5], [126, 70, 15],
  [50, 76, -35], [160, 76, 35], [104, 60, 0], [72, 58, -15], [138, 56, 20],
  [92, 46, -8], [120, 44, 12],
];

function Basket({ shrimp = 6, liner = '#0B3D3A' }: { shrimp?: number; liner?: string }) {
  return (
    <>
      {/* papel a cuadros que asoma de la canasta */}
      <path d="M38 98 L58 70 L150 70 L170 98 Z" fill="#FFFFFF" />
      <path d="M58 70 L70 98 M80 70 L88 98 M104 70 L104 98 M128 70 L120 98 M150 70 L138 98" stroke={liner} strokeWidth="5" opacity=".85" />
      {PILE.slice(0, shrimp).reverse().map(([x, y, r], i) => (
        <Shrimp key={i} x={x - 12} y={y} r={r} s={0.95} />
      ))}
      {/* canasta tejida */}
      <path d="M30 100 L178 100 L162 164 Q104 176 46 164 Z" fill="#C98A34" stroke="#8C561A" strokeWidth="3" strokeLinejoin="round" />
      <g stroke="#9C6322" strokeWidth="3" opacity=".7">
        <path d="M42 118 L166 118 M46 134 L162 134 M50 150 L158 150" />
        <path d="M60 100 L66 168 M84 100 L86 172 M104 100 L104 173 M124 100 L122 172 M148 100 L142 168" strokeDasharray="8 8" />
      </g>
      <rect x="24" y="94" width="160" height="12" rx="6" fill="#A86E26" stroke="#8C561A" strokeWidth="3" />
    </>
  );
}

function Cup({ tint, x = 0 }: { tint: string; x?: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M142 18 L130 62" stroke="#FF5A3C" strokeWidth="6" strokeLinecap="round" />
      <path d="M96 54 L164 54 L156 166 Q130 174 104 166 Z" fill="#FFFFFF" stroke="#0B3D3A" strokeWidth="4" strokeLinejoin="round" />
      <path d="M100 76 L160 76 L155 162 Q130 170 105 162 Z" fill={tint} />
      <rect x="90" y="46" width="80" height="12" rx="6" fill="#0B3D3A" />
    </g>
  );
}

export function Art({ art, title, className }: { art: Product['art']; title?: string; className?: string }) {
  const tint = art.tint ?? CRUST;
  let body: React.ReactNode;

  switch (art.kind) {
    case 'canasta':
      body = <Basket shrimp={art.shrimp} liner={art.tint ?? '#FF5A3C'} />;
      break;
    case 'combo':
      body = (
        <>
          <rect x="16" y="150" width="176" height="18" rx="9" fill={art.tint ?? '#0B3D3A'} />
          <g transform="translate(-14 -4) scale(.86)">
            <Basket shrimp={art.shrimp} liner="#FF5A3C" />
          </g>
          <g transform="translate(66 26) scale(.68)">
            <Cup tint="#C9E265" />
          </g>
        </>
      );
      break;
    case 'sanduche':
      body = (
        <>
          <ellipse cx="104" cy="150" rx="78" ry="14" fill="#0B3D3A" opacity=".15" />
          <path d="M34 120 Q104 150 174 120 L170 136 Q104 162 38 136 Z" fill="#D9A25A" stroke="#8C561A" strokeWidth="3" />
          <path d="M40 116 Q104 132 168 116" stroke="#7DBB4A" strokeWidth="10" strokeLinecap="round" fill="none" />
          {[52, 82, 112, 142].map((x, i) => (
            <Shrimp key={i} x={x - 8} y={108} r={i % 2 ? 8 : -8} s={0.7} />
          ))}
          <path d="M30 104 Q104 30 178 104 Z" fill="#E8B067" stroke="#8C561A" strokeWidth="3" strokeLinejoin="round" />
          <g fill="#FFF3D6">
            <ellipse cx="80" cy="74" rx="4" ry="2" />
            <ellipse cx="104" cy="66" rx="4" ry="2" />
            <ellipse cx="128" cy="76" rx="4" ry="2" />
          </g>
        </>
      );
      break;
    case 'papas':
      body = (
        <>
          {[70, 84, 98, 112, 126, 140].map((x, i) => (
            <rect key={x} x={x} y={40 + (i % 3) * 10} width="12" height="80" rx="3" fill="#F6C24B" stroke="#C98A1E" strokeWidth="2" transform={`rotate(${(i - 2.5) * 5} ${x} 120)`} />
          ))}
          <path d="M58 96 L150 96 L138 170 L70 170 Z" fill="#FF5A3C" stroke="#B8361E" strokeWidth="3" strokeLinejoin="round" />
          <path d="M84 120 C 92 108, 116 108, 124 120" stroke="#FFFFFF" strokeWidth="6" fill="none" strokeLinecap="round" />
        </>
      );
      break;
    case 'patacon':
      body = (
        <>
          <ellipse cx="104" cy="150" rx="80" ry="16" fill="#0B3D3A" opacity=".15" />
          {[[66, 120], [134, 120], [100, 92], [100, 140]].map(([x, y], i) => (
            <g key={i}>
              <ellipse cx={x} cy={y} rx="36" ry="24" fill="#E7B24A" stroke="#A8701E" strokeWidth="3" />
              <ellipse cx={x} cy={y} rx="22" ry="13" fill="none" stroke="#F7D489" strokeWidth="3" strokeDasharray="4 6" />
            </g>
          ))}
        </>
      );
      break;
    case 'yuca':
      body = (
        <>
          <ellipse cx="104" cy="152" rx="80" ry="14" fill="#0B3D3A" opacity=".15" />
          {[[40, 120, -12], [70, 104, 8], [100, 124, -4], [118, 96, 14], [56, 140, 4]].map(([x, y, r], i) => (
            <rect key={i} x={x} y={y} width="92" height="22" rx="10" fill="#F0D27A" stroke="#B98B2A" strokeWidth="3" transform={`rotate(${r} ${x + 46} ${y + 11})`} />
          ))}
        </>
      );
      break;
    case 'salsa':
      body = (
        <>
          <ellipse cx="104" cy="160" rx="62" ry="12" fill="#0B3D3A" opacity=".15" />
          <path d="M50 96 L158 96 L148 156 Q104 168 60 156 Z" fill="#FFFFFF" stroke="#0B3D3A" strokeWidth="4" strokeLinejoin="round" />
          <ellipse cx="104" cy="96" rx="54" ry="16" fill={tint} stroke="#0B3D3A" strokeWidth="4" />
          <path d="M80 92 q 10 -8 20 0 t 20 0" stroke="#FFFFFF" strokeWidth="3" fill="none" opacity=".6" />
        </>
      );
      break;
    case 'bebida':
      body = <Cup tint={tint} x={-26} />;
      break;
    case 'postre':
      body =
        art.tint === '#FFFFFF' ? (
          <>
            <path d="M64 104 L144 104 L134 166 L74 166 Z" fill="#0B3D3A" />
            <circle cx="104" cy="88" r="34" fill="#FFFDF6" stroke="#D9CFAE" strokeWidth="3" />
            <circle cx="86" cy="76" r="4" fill="#C98A34" />
            <circle cx="114" cy="70" r="3" fill="#C98A34" />
            <circle cx="120" cy="96" r="4" fill="#C98A34" />
          </>
        ) : (
          <>
            <ellipse cx="104" cy="156" rx="76" ry="14" fill="#0B3D3A" opacity=".15" />
            {[[70, 130], [138, 130], [104, 104]].map(([x, y], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r="30" fill="#E9C98E" stroke="#A8701E" strokeWidth="3" />
                <path d={`M${x - 18} ${y - 6} q 8 -8 16 0 t 16 0 M${x - 14} ${y + 8} q 8 -8 16 0 t 14 0`} stroke="#FFF6DF" strokeWidth="3" fill="none" />
              </g>
            ))}
          </>
        );
      break;
    case 'ensalada':
      body = (
        <>
          <path d="M34 104 L174 104 Q170 164 104 168 Q38 164 34 104 Z" fill="#FFFFFF" stroke="#0B3D3A" strokeWidth="4" strokeLinejoin="round" />
          {art.tint ? (
            <>
              <ellipse cx="104" cy="104" rx="66" ry="18" fill="#F6F1E4" />
              {[[70, 100], [90, 96], [110, 102], [130, 98], [146, 104], [80, 108], [120, 108]].map(([x, y], i) => (
                <ellipse key={i} cx={x} cy={y} rx="6" ry="4" fill={art.tint} />
              ))}
            </>
          ) : (
            <>
              <ellipse cx="104" cy="104" rx="66" ry="18" fill="#F2E6F2" />
              {[[70, 100], [96, 94], [124, 100], [146, 104]].map(([x, y], i) => (
                <ellipse key={i} cx={x} cy={y} rx="14" ry="7" fill="none" stroke="#9B3D8C" strokeWidth="4" />
              ))}
              {[[84, 106], [112, 104], [136, 98]].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="7" fill="#E5402A" />
              ))}
            </>
          )}
        </>
      );
      break;
  }

  return (
    <svg viewBox="0 0 208 184" className={className} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {body}
    </svg>
  );
}
