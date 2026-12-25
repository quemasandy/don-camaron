import { formatMoney, STATUS_LABELS } from '@don-camaron/shared';
import { Link, useLocation, useParams } from 'react-router';
import { StatusSteps } from '../components/StatusSteps';
import { useApi } from '../lib/api-context';
import { useAsync } from '../lib/hooks';

const MESSAGES = {
  recibido: 'Recibimos tu pedido. En un momento entra a la freidora.',
  en_cocina: 'Estamos brosterizando tus camarones.',
  en_camino: 'Tu pedido salió de la cocina y va en camino.',
  entregado: 'Entregado. ¡Buen provecho!',
  cancelado: 'Este pedido fue cancelado. Si no lo pediste así, escríbenos.',
} as const;

export function OrderPage() {
  const { id = '' } = useParams();
  const api = useApi();
  const location = useLocation();
  const justPlaced = (location.state as { justPlaced?: boolean } | null)?.justPlaced;
  // Preguntamos cada 5 segundos por el estado; con WebSockets o SSE sería en tiempo real.
  const { data: order, error, loading } = useAsync(() => api.getOrder(id), [api, id], 5000);

  if (loading && !order) return <p className="wrap page muted">Buscando tu pedido…</p>;
  if (error && !order)
    return (
      <div className="wrap page narrow empty">
        <h1>No encontramos ese pedido</h1>
        <p>{error.message}</p>
        <Link className="btn btn-primary" to="/pedido">
          Buscar otro código
        </Link>
      </div>
    );
  if (!order) return null;

  const eta = new Date(order.estimatedAt).toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' });
  const closed = order.status === 'entregado' || order.status === 'cancelado';

  return (
    <div className="wrap page narrow">
      <p className="code-line">
        Pedido <strong>{order.id}</strong>
      </p>
      <h1>{justPlaced ? `¡Gracias, ${order.firstName}! Tu pedido está hecho.` : `${STATUS_LABELS[order.status]}`}</h1>
      <p className="lead-dark">{MESSAGES[order.status]}</p>
      {!closed && (
        <p className="eta">
          Llega aproximadamente a las <strong>{eta}</strong> a tu {order.deliveryType === 'oficina' ? 'oficina' : 'casa'} en {order.zoneName}.
        </p>
      )}
      {order.status !== 'cancelado' && <StatusSteps status={order.status} events={order.events} />}

      <section className="panel receipt">
        <h2 className="sub">Detalle</h2>
        <ul className="mini-lines">
          {order.items.map((l, i) => (
            <li key={i}>
              <span>
                {l.quantity} × {l.name}
                {l.label && <small>{l.label}</small>}
              </span>
              <span>{formatMoney(l.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="summary">
          <div>
            <dt>Subtotal</dt>
            <dd>{formatMoney(order.subtotal)}</dd>
          </div>
          {order.discount > 0 && (
            <div className="summary-discount">
              <dt>Cupón {order.couponCode}</dt>
              <dd>−{formatMoney(order.discount)}</dd>
            </div>
          )}
          <div>
            <dt>Envío</dt>
            <dd>{order.deliveryFee ? formatMoney(order.deliveryFee) : 'Gratis'}</dd>
          </div>
          <div className="summary-total">
            <dt>Total</dt>
            <dd>{formatMoney(order.total)}</dd>
          </div>
        </dl>
        <p className="muted">{order.paymentMethod === 'efectivo' ? 'Pagas en efectivo al recibir.' : 'Pago de prueba: no se cobró nada.'}</p>
      </section>
      <p className="muted">Guarda el código {order.id} para volver a ver tu pedido desde “Mi pedido”.</p>
      <Link to="/" className="btn btn-ghost-dark">
        Volver al menú
      </Link>
    </div>
  );
}
