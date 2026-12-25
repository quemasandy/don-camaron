import { Art } from '../components/Art';
import { HatMark, ShrimpMark, TicketMark, Wordmark } from '../components/Marks';

const RED = [
  { name: 'Ají', hex: '#D42A1F', use: 'Botones y acción principal' },
  { name: 'Vino', hex: '#7A1414', use: 'Encabezados, texto sobre claro' },
  { name: 'Tomate', hex: '#F2593A', use: 'El camarón, ilustraciones' },
  { name: 'Dorado', hex: '#F5B331', use: 'Precio, acentos, costra' },
  { name: 'Arroz', hex: '#FFF8F1', use: 'Fondo' },
  { name: 'Tinta', hex: '#2A0B0A', use: 'Texto' },
];
const SEA = [
  { name: 'Mar', hex: '#0F3B5F', use: 'Fondo de marca alternativo' },
  { name: 'Ola', hex: '#2C6E91', use: 'Detalles' },
  { name: 'Espuma', hex: '#F4F8FB', use: 'Fondo' },
  { name: 'Ají', hex: '#D42A1F', use: 'El camarón sigue en rojo' },
  { name: 'Dorado', hex: '#F5B331', use: 'Acento' },
];

function Swatches({ colors }: { colors: typeof RED }) {
  return (
    <ul className="swatches">
      {colors.map((c) => (
        <li key={c.hex + c.name}>
          <span className="chip" style={{ background: c.hex }} />
          <strong>{c.name}</strong>
          <code>{c.hex}</code>
          <small>{c.use}</small>
        </li>
      ))}
    </ul>
  );
}

/** Tablero de marca: tres direcciones de logo, paletas y empaque, para elegir. */
export function BrandPage() {
  return (
    <div className="wrap page brand">
      <h1 className="page-title">Marca Don Camarón</h1>
      <p className="lead-dark">Tres direcciones de logo para elegir. Las tres se leen a 40 px y se imprimen en una sola tinta.</p>

      <section className="direction">
        <h2>1. Wordmark</h2>
        <p>El nombre en letra condensada, como en los banners, y un camarón de tres formas. Es la que usa hoy la tienda.</p>
        <div className="direction-row">
          <div className="board board-red">
            <Wordmark color="#FFFFFF" accent="#F5B331" tagline="Camaronería ecuatoriana" className="wm" />
          </div>
          <div className="board board-light">
            <Wordmark color="#7A1414" accent="#D42A1F" tagline="Desde la costa" className="wm" />
          </div>
          <div className="board board-sea">
            <Wordmark color="#FFFFFF" accent="#F5B331" className="wm" />
          </div>
          <div className="board board-light sizes">
            <ShrimpMark color="#D42A1F" className="m40" title="Camarón a 40 px" />
            <ShrimpMark color="#2A0B0A" className="m24" title="Camarón a 24 px" />
          </div>
        </div>
      </section>

      <section className="direction">
        <h2>2. Letrero de muelle</h2>
        <p>Una placa con esquinas de boleto y el texto calado: en una tinta, las letras quedan del color del papel o del cartón.</p>
        <div className="direction-row">
          <div className="board board-light">
            <TicketMark ink="#D42A1F" className="ticket" />
          </div>
          <div className="board board-kraft">
            <TicketMark ink="#7A1414" tagline="Desde la costa" className="ticket" />
          </div>
          <div className="board board-sea">
            <TicketMark ink="#FFFFFF" className="ticket" />
          </div>
        </div>
      </section>

      <section className="direction">
        <h2>3. Sombrero de paja toquilla</h2>
        <p>El camarón con el sombrero de Montecristi, en dos formas. Sirve como ícono de la app, sticker o sello para cerrar la funda.</p>
        <div className="direction-row">
          <div className="board board-red">
            <HatMark color="#FFFFFF" band="#D42A1F" className="hat" title="Camarón con sombrero, blanco sobre rojo" />
          </div>
          <div className="board board-light">
            <HatMark color="#7A1414" band="#FFF8F1" className="hat" title="Camarón con sombrero, vino" />
          </div>
          <div className="board board-sea">
            <HatMark color="#F5B331" band="#0F3B5F" className="hat" title="Camarón con sombrero, dorado sobre mar" />
          </div>
          <div className="board board-light sizes">
            <HatMark color="#D42A1F" className="m40" title="Ícono a 40 px" />
            <HatMark color="#2A0B0A" className="m24" title="Ícono a 24 px" />
          </div>
        </div>
      </section>

      <section className="direction">
        <h2>En el empaque</h2>
        <div className="direction-row">
          <figure>
            <svg viewBox="0 0 200 240" className="mock" role="img" aria-label="Cono de papel rojo con el wordmark en crema">
              <path d="M24 40 L176 40 L108 222 Q100 232 92 222 Z" fill="#D42A1F" stroke="#7A1414" strokeWidth="4" strokeLinejoin="round" />
              <path d="M34 60 L166 60" stroke="#F5B331" strokeWidth="8" />
              <svg x="56" y="76" width="88" height="88">
                <HatMark color="#FFF8F1" />
              </svg>
            </svg>
            <figcaption>Cono de papel, ícono en una tinta</figcaption>
          </figure>
          <figure>
            <svg viewBox="0 0 200 240" className="mock" role="img" aria-label="Funda kraft de delivery con el letrero en vino">
              <rect x="30" y="50" width="140" height="176" rx="6" fill="#C89B62" stroke="#8C6A3A" strokeWidth="3" />
              <path d="M72 50 Q72 18 100 18 Q128 18 128 50" fill="none" stroke="#8C6A3A" strokeWidth="6" />
              <rect x="30" y="204" width="140" height="22" fill="#D42A1F" />
              <svg x="40" y="104" width="120" height="56">
                <TicketMark ink="#7A1414" />
              </svg>
            </svg>
            <figcaption>Funda kraft, letrero en una tinta</figcaption>
          </figure>
          <figure>
            <svg viewBox="0 0 200 240" className="mock" role="img" aria-label="Funda azul de mar con el wordmark blanco">
              <rect x="30" y="50" width="140" height="176" rx="6" fill="#0F3B5F" />
              <path d="M72 50 Q72 18 100 18 Q128 18 128 50" fill="none" stroke="#0A2540" strokeWidth="6" />
              <path d="M30 206 q 17.5 -10 35 0 t 35 0 t 35 0 t 35 0 V226 H30 Z" fill="#2C6E91" />
              <svg x="40" y="110" width="120" height="30">
                <Wordmark color="#FFFFFF" accent="#F5B331" />
              </svg>
            </svg>
            <figcaption>Funda en la paleta de mar</figcaption>
          </figure>
          <figure>
            <div className="mock-tile">
              <Art art={{ kind: 'cono' }} />
            </div>
            <figcaption>El Cono Playero en el menú</figcaption>
          </figure>
        </div>
      </section>

      <h2>Paleta principal: rojos</h2>
      <Swatches colors={RED} />
      <h2>Paleta alternativa: mar</h2>
      <Swatches colors={SEA} />
    </div>
  );
}
