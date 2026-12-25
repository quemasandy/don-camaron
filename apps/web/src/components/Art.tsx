import { useId } from 'react';
import type { Product } from '@don-camaron/shared';

// Ilustraciones propias en SVG, con degradados y sombras para que se vean como producto.
// Cuando haya fotos de estudio, este componente es el único lugar que hay que cambiar.

const makeIds = (base: string) => ({
  crust: `${base}-crust`,
  tail: `${base}-tail`,
  weave: `${base}-weave`,
  liner: `${base}-liner`,
  basket: `${base}-basket`,
  shadow: `${base}-shadow`,
  glass: `${base}-glass`,
  fry: `${base}-fry`,
  paper: `${base}-paper`,
});
type Ids = ReturnType<typeof makeIds>;

function Defs({ ids }: { ids: Ids }) {
  return (
    <defs>
      <radialGradient id={ids.crust} cx="40%" cy="30%" r="80%">
        <stop offset="0" stopColor="#FBD37A" />
        <stop offset=".45" stopColor="#E9A13A" />
        <stop offset="1" stopColor="#A9561A" />
      </radialGradient>
      <linearGradient id={ids.tail} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#FF8A68" />
        <stop offset="1" stopColor="#C8261C" />
      </linearGradient>
      <linearGradient id={ids.basket} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#E0A24A" />
        <stop offset="1" stopColor="#9C5E1E" />
      </linearGradient>
      <pattern id={ids.weave} width="16" height="12" patternUnits="userSpaceOnUse">
        <path d="M0 6 Q4 0 8 6 T16 6" fill="none" stroke="#7A4512" strokeOpacity=".45" strokeWidth="2" />
      </pattern>
      <pattern id={ids.liner} width="14" height="14" patternUnits="userSpaceOnUse">
        <rect width="14" height="14" fill="#FFF8F1" />
        <rect width="7" height="7" fill="#D42A1F" fillOpacity=".85" />
        <rect x="7" y="7" width="7" height="7" fill="#D42A1F" fillOpacity=".85" />
      </pattern>
      <radialGradient id={ids.shadow} cx="50%" cy="50%" r="50%">
        <stop offset="0" stopColor="#2A0B0A" stopOpacity=".35" />
        <stop offset="1" stopColor="#2A0B0A" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={ids.glass} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity=".55" />
        <stop offset=".3" stopColor="#FFFFFF" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={ids.fry} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FCE08A" />
        <stop offset="1" stopColor="#E2A43A" />
      </linearGradient>
      <linearGradient id={ids.paper} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#A81C14" />
        <stop offset=".5" stopColor="#D42A1F" />
        <stop offset="1" stopColor="#8E1712" />
      </linearGradient>
    </defs>
  );
}

const Shadow = ({ ids, cx = 104, cy = 168, rx = 82 }: { ids: Ids; cx?: number; cy?: number; rx?: number }) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry={rx * 0.14} fill={`url(#${ids.shadow})`} />
);

/** Un camarón brosterizado: cuerpo curvo empanizado, brillo y cola coral. */
function Shrimp({ ids, x, y, r = 0, s = 1 }: { ids: Ids; x: number; y: number; r?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d="M-4 10 L-19 0 L-17 20 Z" fill={`url(#${ids.tail})`} stroke="rgba(42,11,10,.18)" strokeWidth="1" strokeLinejoin="round" />
      <path d="M-6 8 C 0 -17, 35 -21, 39 4" fill="none" stroke="#9A4F16" strokeWidth="16.5" strokeLinecap="round" />
      <path d="M-6 8 C 0 -17, 35 -21, 39 4" fill="none" stroke={`url(#${ids.crust})`} strokeWidth="15" strokeLinecap="round" />
      <path d="M1 -1 C 8 -11, 25 -13, 33 -3" fill="none" stroke="#FFF1C4" strokeOpacity=".75" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="1.5 5" />
      <path d="M4 -6 C 10 -11, 18 -12, 24 -10" fill="none" stroke="#FFFFFF" strokeOpacity=".5" strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

/** Camarón popcorn: trocitos redondos empanizados. */
const Popcorn = ({ ids, x, y, r = 9 }: { ids: Ids; x: number; y: number; r?: number }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={`url(#${ids.crust})`} stroke="rgba(42,11,10,.2)" strokeWidth="1" />
    <circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.25} fill="#FFF1C4" opacity=".55" />
  </g>
);

const PILE: Array<[number, number, number]> = [
  [62, 92, -20], [104, 84, 10], [146, 92, 25], [84, 74, -5], [126, 70, 15],
  [50, 76, -35], [160, 76, 35], [104, 60, 0], [72, 58, -15], [138, 56, 20],
  [92, 46, -8], [120, 44, 12],
];

function Basket({ ids, shrimp = 6 }: { ids: Ids; shrimp?: number }) {
  return (
    <>
      <Shadow ids={ids} />
      <path d="M36 100 L56 66 L152 66 L172 100 Z" fill={`url(#${ids.liner})`} stroke="rgba(42,11,10,.18)" strokeWidth="1" />
      {PILE.slice(0, shrimp).reverse().map(([x, y, r], i) => (
        <Shrimp key={i} ids={ids} x={x - 12} y={y} r={r} s={0.95} />
      ))}
      <path d="M30 100 L178 100 L162 164 Q104 176 46 164 Z" fill={`url(#${ids.basket})`} stroke="rgba(42,11,10,.22)" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M30 100 L178 100 L162 164 Q104 176 46 164 Z" fill={`url(#${ids.weave})`} />
      <path d="M40 112 Q104 120 168 112" stroke="#FFF1C4" strokeOpacity=".35" strokeWidth="3" fill="none" />
      <rect x="24" y="94" width="160" height="12" rx="6" fill="#B87A2C" stroke="rgba(42,11,10,.22)" strokeWidth="1.2" />
    </>
  );
}

function Cup({ ids, tint, x = 0 }: { ids: Ids; tint: string; x?: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <Shadow ids={ids} cx={130} cy={170} rx={40} />
      <path d="M142 16 L130 62" stroke="#D42A1F" strokeWidth="6" strokeLinecap="round" />
      <path d="M96 54 L164 54 L156 166 Q130 174 104 166 Z" fill="#FFFFFF" stroke="rgba(42,11,10,.22)" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M100 74 L160 74 L155 162 Q130 170 105 162 Z" fill={tint} />
      <path d="M100 74 L160 74 L155 162 Q130 170 105 162 Z" fill={`url(#${ids.glass})`} />
      <circle cx="118" cy="110" r="3" fill="#FFFFFF" opacity=".6" />
      <circle cx="140" cy="130" r="2" fill="#FFFFFF" opacity=".6" />
      <rect x="90" y="46" width="80" height="12" rx="6" fill="#7A1414" />
    </g>
  );
}

/** Cono de papel con camarón popcorn y papas, encajado sobre un vaso. */
function Cone({ ids }: { ids: Ids }) {
  const bits: Array<[number, number, number]> = [
    [70, 54, 10], [90, 46, 11], [112, 44, 10], [132, 50, 10], [80, 70, 10], [102, 64, 11], [124, 68, 10], [146, 64, 9], [60, 70, 8],
  ];
  return (
    <>
      <Shadow ids={ids} cy={174} rx={46} />
      {/* vaso abajo */}
      <path d="M74 120 L134 120 L128 172 Q104 178 80 172 Z" fill="#FFFFFF" stroke="rgba(42,11,10,.22)" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M77 140 L131 140 L128 170 Q104 176 80 170 Z" fill="#F2C14E" />
      <path d="M77 140 L131 140 L128 170 Q104 176 80 170 Z" fill={`url(#${ids.glass})`} />
      {/* papas que asoman del cono */}
      {[[62, 22, -24], [80, 16, -10], [124, 14, 8], [142, 20, 22]].map(([x, y, r], i) => (
        <rect key={i} x={x} y={y} width="10" height="56" rx="3" fill={`url(#${ids.fry})`} stroke="rgba(42,11,10,.18)" strokeWidth="1" transform={`rotate(${r} ${x + 5} ${y + 56})`} />
      ))}
      {bits.map(([x, y, r], i) => (
        <Popcorn key={i} ids={ids} x={x} y={y} r={r} />
      ))}
      {/* cono */}
      <path d="M48 70 L160 70 L110 150 Q104 156 98 150 Z" fill={`url(#${ids.paper})`} stroke="rgba(42,11,10,.22)" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M58 84 L150 84" stroke="#F5B331" strokeWidth="7" />
      <path d="M64 70 L96 140" stroke="#FFFFFF" strokeOpacity=".18" strokeWidth="8" />
      {/* salsa */}
      <ellipse cx="160" cy="112" rx="18" ry="6" fill="#F5B331" stroke="rgba(42,11,10,.2)" strokeWidth="1" />
      <path d="M142 112 L146 132 Q160 138 174 132 L178 112" fill="#FFFFFF" stroke="rgba(42,11,10,.2)" strokeWidth="1" />
    </>
  );
}

export function Art({ art, title, className }: { art: Product['art']; title?: string; className?: string }) {
  const ids = makeIds(`a${useId().replace(/[^a-zA-Z0-9]/g, '')}`);
  const tint = art.tint ?? '#E9A13A';
  let body: React.ReactNode;

  switch (art.kind) {
    case 'canasta':
      body = <Basket ids={ids} shrimp={art.shrimp} />;
      break;
    case 'cono':
      body = <Cone ids={ids} />;
      break;
    case 'combo':
      body = (
        <>
          <rect x="12" y="152" width="184" height="16" rx="8" fill="#7A1414" />
          <g transform="translate(-14 -6) scale(.86)">
            <Basket ids={ids} shrimp={art.shrimp} />
          </g>
          <g transform="translate(66 24) scale(.68)">
            <Cup ids={ids} tint="#F2C14E" />
          </g>
        </>
      );
      break;
    case 'sanduche':
      body = (
        <>
          <Shadow ids={ids} cy={154} />
          <path d="M34 120 Q104 150 174 120 L170 136 Q104 162 38 136 Z" fill="#D9A25A" stroke="rgba(42,11,10,.22)" strokeWidth="1.2" />
          <path d="M40 116 Q104 132 168 116" stroke="#6DAE3F" strokeWidth="10" strokeLinecap="round" fill="none" />
          {[52, 82, 112, 142].map((x, i) => (
            <Shrimp key={i} ids={ids} x={x - 8} y={108} r={i % 2 ? 8 : -8} s={0.7} />
          ))}
          <path d="M30 104 Q104 28 178 104 Z" fill={`url(#${ids.crust})`} stroke="rgba(42,11,10,.22)" strokeWidth="1.2" strokeLinejoin="round" />
          <g fill="#FFF3D6">
            <ellipse cx="80" cy="74" rx="4" ry="2" />
            <ellipse cx="104" cy="64" rx="4" ry="2" />
            <ellipse cx="128" cy="76" rx="4" ry="2" />
          </g>
        </>
      );
      break;
    case 'papas':
      body = (
        <>
          <Shadow ids={ids} rx={60} />
          {[70, 84, 98, 112, 126, 140].map((x, i) => (
            <rect key={x} x={x} y={36 + (i % 3) * 10} width="12" height="84" rx="3" fill={`url(#${ids.fry})`} stroke="rgba(42,11,10,.18)" strokeWidth="1" transform={`rotate(${(i - 2.5) * 5} ${x} 120)`} />
          ))}
          <path d="M56 96 L152 96 L138 170 L70 170 Z" fill={`url(#${ids.paper})`} stroke="rgba(42,11,10,.22)" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M64 110 L144 110" stroke="#F5B331" strokeWidth="5" />
        </>
      );
      break;
    case 'patacon':
      body = (
        <>
          <Shadow ids={ids} cy={160} />
          {[[66, 120], [134, 120], [100, 92], [100, 140]].map(([x, y], i) => (
            <g key={i}>
              <ellipse cx={x} cy={y} rx="36" ry="24" fill={`url(#${ids.crust})`} stroke="rgba(42,11,10,.22)" strokeWidth="1.2" />
              <ellipse cx={x} cy={y} rx="22" ry="13" fill="none" stroke="#FCE08A" strokeWidth="3" strokeDasharray="4 6" />
            </g>
          ))}
        </>
      );
      break;
    case 'yuca':
      body = (
        <>
          <Shadow ids={ids} cy={160} />
          {[[40, 120, -12], [70, 104, 8], [100, 124, -4], [118, 96, 14], [56, 140, 4]].map(([x, y, r], i) => (
            <rect key={i} x={x} y={y} width="92" height="22" rx="10" fill={`url(#${ids.fry})`} stroke="rgba(42,11,10,.22)" strokeWidth="1.2" transform={`rotate(${r} ${x + 46} ${y + 11})`} />
          ))}
        </>
      );
      break;
    case 'salsa':
      body = (
        <>
          <Shadow ids={ids} cy={164} rx={62} />
          <path d="M50 96 L158 96 L148 156 Q104 168 60 156 Z" fill="#FFFFFF" stroke="rgba(42,11,10,.22)" strokeWidth="1.2" strokeLinejoin="round" />
          <ellipse cx="104" cy="96" rx="54" ry="16" fill={tint} stroke="rgba(42,11,10,.22)" strokeWidth="1.2" />
          <path d="M80 92 q 10 -8 20 0 t 20 0" stroke="#FFFFFF" strokeWidth="3" fill="none" opacity=".7" />
        </>
      );
      break;
    case 'bebida':
      body = <Cup ids={ids} tint={tint} x={-26} />;
      break;
    case 'postre':
      body =
        art.tint === '#FFFFFF' ? (
          <>
            <Shadow ids={ids} cy={170} rx={50} />
            <path d="M64 104 L144 104 L134 166 L74 166 Z" fill="#7A1414" />
            <circle cx="104" cy="88" r="34" fill="#FFFDF6" stroke="rgba(42,11,10,.22)" strokeWidth="1.2" />
            <circle cx="86" cy="76" r="4" fill="#C98A34" />
            <circle cx="114" cy="70" r="3" fill="#C98A34" />
            <circle cx="120" cy="96" r="4" fill="#C98A34" />
          </>
        ) : (
          <>
            <Shadow ids={ids} cy={162} />
            {[[70, 130], [138, 130], [104, 104]].map(([x, y], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r="30" fill={`url(#${ids.crust})`} stroke="rgba(42,11,10,.22)" strokeWidth="1.2" />
                <path d={`M${x - 18} ${y - 6} q 8 -8 16 0 t 16 0 M${x - 14} ${y + 8} q 8 -8 16 0 t 14 0`} stroke="#FFF6DF" strokeWidth="3" fill="none" />
              </g>
            ))}
          </>
        );
      break;
    case 'ensalada':
      body = (
        <>
          <Shadow ids={ids} cy={170} />
          <path d="M34 104 L174 104 Q170 164 104 168 Q38 164 34 104 Z" fill="#FFFFFF" stroke="rgba(42,11,10,.22)" strokeWidth="1.2" strokeLinejoin="round" />
          {art.tint ? (
            <>
              <ellipse cx="104" cy="104" rx="66" ry="18" fill="#F6F1E4" />
              {[[70, 100], [90, 96], [110, 102], [130, 98], [146, 104], [80, 108], [120, 108]].map(([x, y], i) => (
                <ellipse key={i} cx={x} cy={y} rx="6" ry="4" fill={art.tint} />
              ))}
            </>
          ) : (
            <>
              <ellipse cx="104" cy="104" rx="66" ry="18" fill="#F7E8EE" />
              {[[70, 100], [96, 94], [124, 100], [146, 104]].map(([x, y], i) => (
                <ellipse key={i} cx={x} cy={y} rx="14" ry="7" fill="none" stroke="#9B3D8C" strokeWidth="4" />
              ))}
              {[[84, 106], [112, 104], [136, 98]].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="7" fill="#D42A1F" />
              ))}
            </>
          )}
        </>
      );
      break;
  }

  return (
    <svg viewBox="0 0 208 184" className={className} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <Defs ids={ids} />
      {body}
    </svg>
  );
}
