import { isOpen, formatMoney, HOURS } from '@don-camaron/shared';
import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { useApi } from '../lib/api-context';
import { useCart } from '../state/cart';
import { Logo } from './Logo';

export function Layout() {
  const { count, quote } = useCart();
  const api = useApi();
  const { pathname } = useLocation();
  const open = isOpen();

  // Al cambiar de página, volvemos arriba como en un sitio normal.
  useEffect(() => window.scrollTo(0, 0), [pathname]);

  return (
    <>
      <a className="skip" href="#contenido">
        Saltar al contenido
      </a>
      <header className="top">
        <div className="wrap top-row">
          <Link to="/" className="brand" aria-label="Don Camarón, inicio">
            <Logo />
          </Link>
          <nav className="nav" aria-label="Principal">
            <NavLink to="/" end>
              Menú
            </NavLink>
            <NavLink to="/pedido">Mi pedido</NavLink>
          </nav>
          <Link to="/carrito" className="cart-btn" aria-label={`Carrito, ${count} productos`}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 9h18l-2 11H5L3 9Zm5 0 4-6 4 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
            </svg>
            <span className="cart-count">{count}</span>
            {count > 0 && <span className="cart-total">{formatMoney(quote().subtotal)}</span>}
          </Link>
        </div>
        {!open && (
          <p className="notice">
            Ahora la cocina está cerrada. Atendemos de {HOURS.opensAt} a {HOURS.closesAt}; puedes dejar tu pedido listo.
          </p>
        )}
        {api.demo && (
          <p className="notice demo">Vista previa: los pedidos se guardan solo en este navegador. El pago es simulado.</p>
        )}
      </header>
      <main id="contenido">
        <Outlet />
      </main>
      <footer className="foot">
        <div className="wrap foot-grid">
          <div>
            <Logo small />
            <p>Camarón brosterizado en canastas. Cocina oculta en Quito: pides por aquí y te lo llevamos a la oficina o a la casa.</p>
          </div>
          <div>
            <h2>Horario</h2>
            <p>
              Todos los días, de {HOURS.opensAt} a {HOURS.closesAt}.
            </p>
            <p>No tenemos local para atención al público.</p>
          </div>
          <div>
            <h2>Cocina</h2>
            <p>
              <Link to="/cocina">Panel de cocina</Link>
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
