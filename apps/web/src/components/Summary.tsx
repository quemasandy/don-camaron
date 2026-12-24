import { formatMoney, RULES, type Quote } from '@don-camaron/shared';

/** Subtotal, envío y total. Se usa en el carrito y en el checkout. */
export function Summary({ q, zoneChosen }: { q: Quote; zoneChosen: boolean }) {
  const missing = RULES.minOrder - q.subtotal;
  const toFree = RULES.freeDeliveryFrom - q.subtotal;
  return (
    <dl className="summary">
      <div>
        <dt>Subtotal</dt>
        <dd>{formatMoney(q.subtotal)}</dd>
      </div>
      <div>
        <dt>Envío</dt>
        <dd>{q.deliveryFee === 0 && q.subtotal >= RULES.freeDeliveryFrom ? 'Gratis' : zoneChosen ? formatMoney(q.deliveryFee) : 'Según tu zona'}</dd>
      </div>
      <div className="summary-total">
        <dt>Total</dt>
        <dd>{formatMoney(q.total)}</dd>
      </div>
      {missing > 0 && <p className="summary-note">Te faltan {formatMoney(missing)} para el pedido mínimo.</p>}
      {missing <= 0 && toFree > 0 && <p className="summary-note">Agrega {formatMoney(toFree)} más y el envío es gratis.</p>}
    </dl>
  );
}
