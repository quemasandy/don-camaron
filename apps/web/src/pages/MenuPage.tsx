import { COUPONS, formatMoney, RULES, type DeliveryType } from '@don-camaron/shared';
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { Picture } from '../components/Picture';
import { Icon } from '../components/Icon';
import { ProductTile } from '../components/ProductTile';
import { PromoCarousel, type Promo } from '../components/PromoCarousel';
import { useCart } from '../state/cart';
import { useDelivery } from '../state/delivery';
import { useMenu } from '../state/menu';

const PROMOS: Promo[] = [
  {
    id: 'cono',
    kicker: 'Nuevo',
    title: 'Cono Playero',
    price: 349,
    note: 'Camarón popcorn, papas o patacón y salsa, encajado sobre tu bebida.',
    cta: 'Pedir el cono',
    to: '/producto/cono-playero',
    art: { kind: 'cono' },
    image: 'fotos/cono-playero.webp',
    tone: 'aji',
  },
  {
    id: 'oficina',
    kicker: `Código ${COUPONS[0].code}`,
    title: 'La oficina paga 10 % menos',
    note: COUPONS[0].description,
    cta: 'Ver cupones',
    to: '/promos',
    art: { kind: 'canasta', shrimp: 12 },
    image: 'fotos/canasta-oficina.webp',
    tone: 'vino',
  },
  {
    id: 'secreto',
    kicker: 'Salsas de la casa',
    title: 'Pídelo bañado en ají',
    note: 'Cuatro formas de pedir tu camarón que no están a la vista.',
    cta: 'Ver los estilos',
    to: '/secreto',
    art: { kind: 'salsa', tint: '#D42A1F' },
    image: 'fotos/salsa-aji.webp',
    tone: 'dorado',
  },
];

export function MenuPage() {
  const { menu, error, loading } = useMenu();
  const { count } = useCart();
  const { type, setType } = useDelivery();
  const [params] = useSearchParams();
  const location = useLocation();
  const state = location.state as { added?: string; scrollTo?: string } | null;
  const [toast, setToast] = useState<string | null>(state?.added ?? null);
  const query = (params.get('q') ?? '').trim().toLowerCase();

  useEffect(() => {
    if (state?.added) setToast(state.added);
    if (state?.scrollTo) document.getElementById(state.scrollTo)?.scrollIntoView({ block: 'start' });
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const results = useMemo(
    () =>
      query && menu
        ? menu.products.filter((p) => `${p.name} ${p.description}`.toLowerCase().includes(query))
        : null,
    [menu, query],
  );

  const pick = (t: DeliveryType) => {
    setType(t);
    document.getElementById('menu')?.scrollIntoView({ block: 'start' });
  };

  if (results) {
    return (
      <div className="wrap page">
        <h1 className="page-title">Resultados para “{params.get('q')}”</h1>
        {results.length === 0 ? (
          <p className="muted">
            No encontramos nada con ese nombre. Prueba con “canasta”, “cono” o “salsa”, o <Link to="/">mira todo el menú</Link>.
          </p>
        ) : (
          <div className="grid">
            {results.map((p) => (
              <ProductTile key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      <PromoCarousel promos={PROMOS} />

      <section className="how wrap" aria-labelledby="how-title">
        <h2 id="how-title">¿Cómo quieres pedir hoy?</h2>
        <div className="how-grid">
          <button type="button" className={type === 'oficina' ? 'how-btn is-on' : 'how-btn'} onClick={() => pick('oficina')} aria-pressed={type === 'oficina'}>
            <Icon name="oficina" size={28} />
            A la oficina
            <small>Lo dejamos en tu piso o en recepción</small>
          </button>
          <button type="button" className={type === 'casa' ? 'how-btn is-on' : 'how-btn'} onClick={() => pick('casa')} aria-pressed={type === 'casa'}>
            <Icon name="casa" size={28} />A la casa
            <small>Envío gratis desde {formatMoney(RULES.freeDeliveryFrom)}</small>
          </button>
          <Link to="/promos" className="how-coupons">
            <Icon name="promos" size={22} />
            Cupones
          </Link>
        </div>
      </section>

      <nav className="cats" aria-label="Categorías del menú" id="menu">
        <div className="wrap cats-row">
          {(menu?.categories ?? []).map((c) => (
            <a key={c.id} href={`#${c.id}`}>
              {c.name}
            </a>
          ))}
        </div>
      </nav>

      <div className="wrap menu">
        {loading && !menu && <p className="muted">Cargando el menú…</p>}
        {error && !menu && (
          <p className="error-text" role="alert">
            No pudimos cargar el menú. {error.message}
          </p>
        )}
        {menu?.categories.map((c) => (
          <section key={c.id} id={c.id} className="cat">
            <header className="cat-head">
              <h2>{c.name}</h2>
              <p>{c.blurb}</p>
            </header>
            <div className={c.id === 'canastas' || c.id === 'combos' || c.id === 'conos' ? 'grid grid-big' : 'grid'}>
              {menu.products
                .filter((p) => p.categoryId === c.id)
                .map((p) => (
                  <ProductTile key={p.id} product={p} />
                ))}
            </div>
          </section>
        ))}
      </div>

      <section className="band band-vino">
        <div className="wrap band-grid">
          <div>
            <h2>El menú que no está a la vista</h2>
            <p>Bañado en ají, al ajillo, glaseado de maracuyá o doble crocante. Pídelo como lo piden los que ya saben.</p>
            <Link to="/secreto" className="btn btn-gold">
              Ver las salsas de la casa
            </Link>
          </div>
          <div className="band-art">
            <Picture image="fotos/canasta-familiar.webp" art={{ kind: 'canasta', shrimp: 9 }} />
          </div>
        </div>
      </section>

      <section className="wrap story-links">
        <Link to="/calidad" className="story-card">
          <h2>Camarón de nuestra costa</h2>
          <p>De dónde viene el camarón y cómo lo preparamos.</p>
        </Link>
        <Link to="/historia" className="story-card">
          <h2>Nuestra historia</h2>
          <p>Por qué empezamos a vender camarón en canasta.</p>
        </Link>
      </section>

      {toast && (
        <div className="toast" role="status">
          <span>Agregaste {toast}.</span>
          <Link to="/carrito">Ver carrito ({count})</Link>
        </div>
      )}
    </>
  );
}
