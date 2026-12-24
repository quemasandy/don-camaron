import { formatMoney, MAX_QUANTITY } from '@don-camaron/shared';
import { Link, useNavigate } from 'react-router';
import { ProductImage } from '../components/ProductImage';
import { Stepper } from '../components/Stepper';
import { Summary } from '../components/Summary';
import { useCart } from '../state/cart';
import { useDelivery } from '../state/delivery';
import { useMenu } from '../state/menu';

export function CartPage() {
  const { lines, quote, dispatch, couponCode, setCouponCode } = useCart();
  const { menu } = useMenu();
  const { type, zoneId } = useDelivery();
  const navigate = useNavigate();
  const q = quote(zoneId || undefined, type);

  if (!lines.length) {
    return (
      <div className="wrap page narrow empty">
        <h1 className="page-title">Tu carrito está vacío</h1>
        <p>Empieza por un Cono Playero o una canasta: la Personal es para uno y la Oficina alcanza para seis.</p>
        <Link className="btn btn-primary" to="/">
          Ver el menú
        </Link>
      </div>
    );
  }

  return (
    <div className="wrap page two-col">
      <section>
        <h1 className="page-title">Tu carrito</h1>
        <ul className="lines">
          {q.lines.map((l, i) => {
            const line = lines[i];
            const product = menu?.products.find((p) => p.id === l.productId);
            return (
              <li key={line.key} className="line">
                <div className="line-art">{product && <ProductImage product={product} />}</div>
                <div className="line-text">
                  <h2>{l.name}</h2>
                  {l.label && <p className="muted">{l.label}</p>}
                  <button type="button" className="link-btn" onClick={() => dispatch({ type: 'remove', key: line.key })}>
                    Quitar
                  </button>
                </div>
                <Stepper
                  value={l.quantity}
                  min={0}
                  max={MAX_QUANTITY}
                  label={`Cantidad de ${l.name}`}
                  onChange={(n) => dispatch({ type: 'setQuantity', key: line.key, quantity: n })}
                />
                <span className="line-price">{formatMoney(l.lineTotal)}</span>
              </li>
            );
          })}
        </ul>
        <Link to="/" className="link-btn">
          Seguir agregando
        </Link>
      </section>
      <aside className="panel">
        <Summary q={q} zoneChosen={!!zoneId} couponError={q.couponError} />
        {couponCode ? (
          <p className="applied">
            Cupón {couponCode}{' '}
            <button type="button" className="link-btn" onClick={() => setCouponCode('')}>
              Quitar
            </button>
          </p>
        ) : (
          <Link to="/promos" className="link-btn">
            ¿Tienes un código?
          </Link>
        )}
        <button type="button" className="btn btn-primary btn-block" disabled={!q.meetsMinimum} onClick={() => navigate('/checkout')}>
          Continuar con la entrega
        </button>
      </aside>
    </div>
  );
}
