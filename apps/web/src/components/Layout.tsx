import { formatMoney, hoursFor, isOpen, upcomingSpecialHours } from '@don-camaron/shared';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router';
import { useApi } from '../lib/api-context';
import { useCart } from '../state/cart';
import { useDelivery } from '../state/delivery';
import { useMenu } from '../state/menu';
import { Icon } from './Icon';
import { Logo } from './Logo';

const dayName = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('es-EC', { weekday: 'long', day: 'numeric', month: 'long' });

/** Aviso de horarios especiales (feriados) de hoy y de la próxima semana. */
function HoursBanner() {
  const today = hoursFor();
  const next = upcomingSpecialHours();
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  let text: string | null = null;
  if (today.special) {
    text = today.opensAt
      ? `Hoy, ${today.special.label}, atendemos de ${today.opensAt} a ${today.closesAt}.`
      : `Hoy, ${today.special.label}, la cocina no abre.`;
  } else if (next.length) {
    const s = next[0];
    text = s.opensAt
      ? `${s.label}: el ${dayName(s.date)} atendemos de ${s.opensAt} a ${s.closesAt}.`
      : `${s.label}: el ${dayName(s.date)} la cocina no abre.`;
  } else if (!isOpen()) {
    text = `Ahora la cocina está cerrada. Abrimos de ${today.opensAt} a ${today.closesAt}; puedes dejar tu pedido listo.`;
  }
  if (!text) return null;
  return (
    <div className="hours-banner">
      <p>{text}</p>
      <button type="button" onClick={() => setHidden(true)} aria-label="Cerrar aviso de horario">
        ×
      </button>
    </div>
  );
}

/** Oficina o casa, y la zona. Queda guardado y llena el checkout. */
function DeliveryBar() {
  const { type, zoneId, setType, setZone } = useDelivery();
  const { menu } = useMenu();
  return (
    <div className="delivery-bar">
      <div className="wrap delivery-row">
        <div className="mode" role="radiogroup" aria-label="Tipo de entrega">
          {(['oficina', 'casa'] as const).map((t) => (
            <button key={t} type="button" role="radio" aria-checked={type === t} className={type === t ? 'is-on' : ''} onClick={() => setType(t)}>
              <Icon name={t} size={18} />
              {t === 'oficina' ? 'Oficina' : 'Casa'}
            </button>
          ))}
        </div>
        <label className="zone">
          <Icon name="ubicacion" size={18} />
          <span className="sr-only">Zona de entrega</span>
          <select value={zoneId} onChange={(e) => setZone(e.target.value)} aria-label="Zona de entrega">
            <option value="">¿A qué zona de Quito?</option>
            {menu?.zones.map((z) => (
              <option key={z.id} value={z.id}>
                {z.name}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}

export function Layout() {
  const { count, quote } = useCart();
  const api = useApi();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');

  // Al cambiar de página, volvemos arriba como en un sitio normal.
  useEffect(() => window.scrollTo(0, 0), [pathname]);
  useEffect(() => setQ(params.get('q') ?? ''), [params]);

  const search = (e: FormEvent) => {
    e.preventDefault();
    navigate(q.trim() ? `/?q=${encodeURIComponent(q.trim())}` : '/');
  };
  const orderNow = () => navigate('/', { state: { scrollTo: 'menu' } });

  return (
    <>
      <a className="skip" href="#contenido">
        Saltar al contenido
      </a>
      <HoursBanner />
      <header className="top">
        <div className="wrap top-row">
          <Link to="/" className="brand" aria-label="Don Camarón, inicio">
            <Logo />
          </Link>
          <nav className="nav" aria-label="Principal">
            <NavLink to="/" end>
              Menú
            </NavLink>
            <NavLink to="/promos">Promos</NavLink>
            <NavLink to="/secreto">Salsas de la casa</NavLink>
            <NavLink to="/calidad">Nuestro camarón</NavLink>
            <NavLink to="/pedido">Mi pedido</NavLink>
          </nav>
          <Link to="/carrito" className="cart-top" aria-label={`Ver carrito (${count})`}>
            <Icon name="carrito" />
            <span className="badge-count">{count}</span>
            {count > 0 && <span className="cart-total">{formatMoney(quote().subtotal)}</span>}
          </Link>
          <button type="button" className="btn btn-gold btn-order" onClick={orderNow}>
            Pedir ahora
          </button>
        </div>
        <form className="wrap search" role="search" onSubmit={search}>
          <Icon name="buscar" size={20} />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar en el menú" aria-label="Buscar en el menú" />
        </form>
      </header>
      <DeliveryBar />
      {api.demo && <p className="demo-note">Vista previa: los pedidos se guardan solo en este navegador y el pago es simulado.</p>}
      <main id="contenido">
        <Outlet />
      </main>
      <footer className="foot">
        <div className="wrap foot-grid">
          <div>
            <Logo small />
            <p>Camarón brosterizado en canastas y conos. Cocina oculta en Quito: pides aquí y te lo llevamos a la oficina o a la casa.</p>
          </div>
          <nav aria-label="Más de Don Camarón">
            <h2>Conócenos</h2>
            <Link to="/calidad">Nuestro camarón</Link>
            <Link to="/historia">Nuestra historia</Link>
            <Link to="/secreto">Salsas de la casa</Link>
            <Link to="/promos">Cupones</Link>
          </nav>
          <div>
            <h2>Horario</h2>
            <p>Todos los días de 11:00 a 21:00, salvo feriados.</p>
            <p>No tenemos local para atención al público.</p>
            <Link to="/cocina">Panel de cocina</Link>
          </div>
        </div>
      </footer>
      <nav className="tabbar" aria-label="Accesos rápidos">
        <NavLink to="/" end>
          <Icon name="inicio" />
          Inicio
        </NavLink>
        <NavLink to="/promos">
          <Icon name="promos" />
          Promos
        </NavLink>
        <NavLink to="/carrito" aria-label={`Carrito, ${count} productos`}>
          <span className="tab-icon">
            <Icon name="carrito" />
            {count > 0 && <span className="badge-count">{count}</span>}
          </span>
          Carrito
        </NavLink>
        <NavLink to="/pedido">
          <Icon name="pedido" />
          Mis pedidos
        </NavLink>
      </nav>
    </>
  );
}
