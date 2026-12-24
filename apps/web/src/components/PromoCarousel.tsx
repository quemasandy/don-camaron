import { formatMoney, type Product } from '@don-camaron/shared';
import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { Picture } from './Picture';

export interface Promo {
  id: string;
  kicker: string;
  title: string;
  price?: number;
  note: string;
  cta: string;
  to: string;
  art: Product['art'];
  image?: string;
  tone: 'aji' | 'vino' | 'dorado';
}

/** Banners de promociones que se deslizan de lado, con botones y flechas del teclado. */
export function PromoCarousel({ promos }: { promos: Promo[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const go = (i: number) => {
    const n = (i + promos.length) % promos.length;
    track.current?.children[n]?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
    setIndex(n);
  };
  // La diapositiva activa es la que tiene el borde izquierdo más cerca del inicio visible del carril.
  // No dividimos por el ancho del carril porque el padding y las diapositivas al 86 % lo descuadran.
  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const start = el.getBoundingClientRect().left + parseFloat(getComputedStyle(el).paddingLeft || '0');
    let best = 0;
    let bestDist = Infinity;
    Array.from(el.children).forEach((child, i) => {
      const d = Math.abs(child.getBoundingClientRect().left - start);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    setIndex(best);
  };

  return (
    <section className="promos" aria-roledescription="carrusel" aria-label="Promociones">
      <div
        className="promo-track"
        ref={track}
        onScroll={onScroll}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') go(index + 1);
          if (e.key === 'ArrowLeft') go(index - 1);
        }}
      >
        {promos.map((p, i) => (
          <article key={p.id} className={`promo promo-${p.tone}`} aria-roledescription="diapositiva" aria-label={`${i + 1} de ${promos.length}: ${p.title}`}>
            <div className="promo-text">
              <p className="promo-kicker">{p.kicker}</p>
              <h2 className="promo-title">{p.title}</h2>
              {p.price != null && <p className="promo-price">{formatMoney(p.price)}</p>}
              <p className="promo-note">{p.note}</p>
              <Link to={p.to} className="btn btn-light">
                {p.cta}
              </Link>
            </div>
            <div className="promo-art">
              <Picture image={p.image} art={p.art} eager={i === 0} />
            </div>
          </article>
        ))}
      </div>
      <div className="promo-controls">
        <button type="button" onClick={() => go(index - 1)} aria-label="Promoción anterior">
          ‹
        </button>
        <div className="dots" role="tablist" aria-label="Elegir promoción">
          {promos.map((p, i) => (
            <button key={p.id} type="button" role="tab" aria-selected={i === index} aria-label={p.title} onClick={() => go(i)} />
          ))}
        </div>
        <button type="button" onClick={() => go(index + 1)} aria-label="Promoción siguiente">
          ›
        </button>
      </div>
    </section>
  );
}
