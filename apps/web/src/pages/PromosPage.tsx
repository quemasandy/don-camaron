import { COUPONS, couponDiscount, findCoupon, formatMoney, PricingError, type Coupon } from '@don-camaron/shared';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { useCart } from '../state/cart';
import { useDelivery } from '../state/delivery';
import { useMenu } from '../state/menu';

export function PromosPage() {
  const { menu } = useMenu();
  const { couponCode, setCouponCode, quote } = useCart();
  const { type } = useDelivery();
  const [code, setCode] = useState('');
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const apply = (raw: string) => {
    const clean = raw.trim().toUpperCase();
    if (!clean) return;
    const coupon = findCoupon(clean);
    if (!coupon) {
      setMessage({ ok: false, text: `El código ${clean} no existe o ya terminó.` });
      return;
    }
    setCouponCode(clean);
    // Si el carrito todavía no cumple, el cupón queda guardado y avisamos qué falta.
    try {
      couponDiscount(clean, quote().subtotal, type);
      setMessage({ ok: true, text: `Listo: ${coupon.title}. Lo verás en tu carrito.` });
    } catch (e) {
      setMessage({ ok: true, text: `Guardamos ${clean}. ${e instanceof PricingError ? e.message : ''}` });
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    apply(code);
  };

  return (
    <div className="wrap page narrow">
      <h1 className="page-title">Promos y cupones</h1>
      <form className="code-form" onSubmit={submit}>
        <label htmlFor="coupon">¿Tienes un código?</label>
        <div className="code-row">
          <input id="coupon" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Escribe tu código" autoCapitalize="characters" />
          <button type="submit" className="btn btn-primary">
            Aplicar
          </button>
        </div>
        {message && (
          <p className={message.ok ? 'ok-text' : 'error-text'} role="status">
            {message.text}
          </p>
        )}
      </form>

      {couponCode && (
        <p className="applied">
          Cupón guardado: <strong>{couponCode}</strong>{' '}
          <button type="button" className="link-btn" onClick={() => setCouponCode('')}>
            Quitar
          </button>
        </p>
      )}

      <div className="coupons">
        {(menu?.coupons ?? COUPONS).map((c: Coupon) => (
          <article key={c.code} className="coupon">
            <div className="coupon-value">{c.kind === 'percent' ? `${c.value} %` : formatMoney(c.value)}</div>
            <div className="coupon-text">
              <h2>{c.title}</h2>
              <p>{c.description}</p>
              <p className="coupon-code">
                Código <strong>{c.code}</strong>
              </p>
            </div>
            <button type="button" className="btn btn-small" onClick={() => apply(c.code)} disabled={couponCode === c.code}>
              {couponCode === c.code ? 'Guardado' : 'Usar'}
            </button>
          </article>
        ))}
      </div>
      <p className="muted small">Promociones de ejemplo. Un cupón por pedido.</p>
      <Link to="/" className="btn btn-ghost-dark">
        Ir al menú
      </Link>
    </div>
  );
}
