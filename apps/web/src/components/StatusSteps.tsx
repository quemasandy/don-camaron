import { STATUS_LABELS, type OrderStatus } from '@don-camaron/shared';

const FLOW: OrderStatus[] = ['recibido', 'en_cocina', 'en_camino', 'entregado'];
const time = (iso: string) => new Date(iso).toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' });

export function StatusSteps({ status, events }: { status: OrderStatus; events: Array<{ status: OrderStatus; at: string }> }) {
  const reached = FLOW.indexOf(status);
  return (
    <ol className="status" aria-label="Estado del pedido">
      {FLOW.map((s, i) => {
        const at = events.find((e) => e.status === s)?.at;
        const state = i < reached ? 'done' : i === reached ? 'now' : 'next';
        return (
          <li key={s} className={`st st-${state}`} aria-current={state === 'now' ? 'step' : undefined}>
            <span className="st-dot" aria-hidden="true" />
            <span className="st-name">{STATUS_LABELS[s]}</span>
            {at && <span className="st-time">{time(at)}</span>}
          </li>
        );
      })}
    </ol>
  );
}
