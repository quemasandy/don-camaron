import { formatMoney, NEXT_STATUS, STATUS_LABELS, type KitchenOrder, type OrderStatus } from '@don-camaron/shared';
import { useState, type FormEvent } from 'react';
import { ApiError } from '../lib/api';
import { useApi } from '../lib/api-context';
import { useAsync } from '../lib/hooks';
import { DEMO_PIN } from '../lib/demo-api';

const PIN_KEY = 'don-camaron:kitchen-pin';
const ACTION: Partial<Record<OrderStatus, string>> = {
  en_cocina: 'Empezar a cocinar',
  en_camino: 'Salió a entregar',
  entregado: 'Marcar entregado',
};
const COLUMNS: OrderStatus[] = ['recibido', 'en_cocina', 'en_camino'];

const minutesAgo = (iso: string) => Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));

function Ticket({ o, busy, onMove }: { o: KitchenOrder; busy: boolean; onMove: (s: OrderStatus) => void }) {
  const next = NEXT_STATUS[o.status].filter((s) => s !== 'cancelado');
  const canCancel = NEXT_STATUS[o.status].includes('cancelado');
  const change = o.cashFor ? o.cashFor - o.total : 0;
  return (
    <article className="ticket" aria-label={`Pedido ${o.id}`}>
      <header>
        <strong>{o.id}</strong>
        <span className={`badge badge-${o.deliveryType}`}>{o.deliveryType === 'oficina' ? 'Oficina' : 'Casa'}</span>
        <span className="muted">hace {minutesAgo(o.createdAt)} min</span>
      </header>
      <ul className="ticket-items">
        {o.items.map((l, i) => (
          <li key={i}>
            <b>{l.quantity}×</b> {l.name}
            {l.label && <small>{l.label}</small>}
          </li>
        ))}
      </ul>
      {o.notes && <p className="ticket-note">{o.notes}</p>}
      <dl className="ticket-info">
        <dt>Cliente</dt>
        <dd>
          {o.customerName}, {o.customerPhone}
        </dd>
        {o.company && (
          <>
            <dt>Empresa</dt>
            <dd>
              {o.company}
              {o.floor && `, ${o.floor}`}
              {o.leaveAtReception && ' (puede quedar en recepción)'}
            </dd>
          </>
        )}
        <dt>Dirección</dt>
        <dd>
          {o.address} ({o.zoneName}). {o.reference}
        </dd>
        {o.couponCode && (
          <>
            <dt>Cupón</dt>
            <dd>
              {o.couponCode}, −{formatMoney(o.discount)}
            </dd>
          </>
        )}
        <dt>Cobro</dt>
        <dd>
          {o.paymentMethod === 'efectivo'
            ? `${formatMoney(o.total)} en efectivo${o.cashFor ? `, paga con ${formatMoney(o.cashFor)} (vuelto ${formatMoney(change)})` : ''}`
            : `${formatMoney(o.total)} ya pagado (prueba)`}
        </dd>
      </dl>
      <footer>
        {next.map((s) => (
          <button key={s} type="button" className="btn btn-small btn-primary" disabled={busy} onClick={() => onMove(s)}>
            {ACTION[s]}
          </button>
        ))}
        {canCancel && (
          <button type="button" className="btn btn-small btn-quiet" disabled={busy} onClick={() => onMove('cancelado')}>
            Cancelar
          </button>
        )}
      </footer>
    </article>
  );
}

function Board({ pin, onLogout }: { pin: string; onLogout: () => void }) {
  const api = useApi();
  const { data, error, setData } = useAsync(() => api.listKitchen(pin), [api, pin], 5000);
  const [busy, setBusy] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [confirmCancel, setConfirmCancel] = useState<string | null>(null);

  if (error instanceof ApiError && error.status === 401) {
    return (
      <div className="wrap page narrow">
        <p className="error-text">El PIN no es correcto.</p>
        <button type="button" className="btn btn-primary" onClick={onLogout}>
          Volver a intentar
        </button>
      </div>
    );
  }

  async function move(id: string, status: OrderStatus) {
    if (status === 'cancelado' && confirmCancel !== id) {
      setConfirmCancel(id);
      return;
    }
    setConfirmCancel(null);
    setBusy(id);
    setProblem(null);
    try {
      const updated = await api.setStatus(pin, id, status);
      setData((list) => (list ?? []).map((o) => (o.id === id ? updated : o)));
    } catch (e) {
      setProblem((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  // Si una consulta falla, avisamos: un tablero vacío o viejo no puede parecer un tablero al día.
  const refreshError = error && !(error instanceof ApiError && error.status === 401) ? error : null;
  if (!data && refreshError) {
    return (
      <div className="wrap page narrow">
        <h1>Cocina</h1>
        <p className="error-text" role="alert">
          No pudimos cargar los pedidos: {refreshError.message} Lo seguimos intentando cada 5 segundos.
        </p>
      </div>
    );
  }
  if (!data) return <p className="wrap page muted">Cargando pedidos…</p>;

  const orders = data;
  const done = orders.filter((o) => o.status === 'entregado' || o.status === 'cancelado').reverse();

  return (
    <div className="wrap page kitchen">
      <div className="kitchen-head">
        <h1>Cocina</h1>
        <p className="muted">Se actualiza solo cada 5 segundos.</p>
        <button type="button" className="link-btn" onClick={onLogout}>
          Salir
        </button>
      </div>
      {refreshError && (
        <p className="stale" role="alert">
          No pudimos actualizar la lista ({refreshError.message}). Lo que ves puede estar desactualizado; seguimos intentando.
        </p>
      )}
      {problem && (
        <p className="error-text" role="alert">
          {problem}
        </p>
      )}
      {confirmCancel && (
        <div className="confirm" role="alertdialog" aria-label="Confirmar cancelación">
          <span>¿Cancelar el pedido {confirmCancel}? El cliente lo verá como cancelado.</span>
          <button type="button" className="btn btn-small btn-quiet" onClick={() => move(confirmCancel, 'cancelado')}>
            Sí, cancelar
          </button>
          <button type="button" className="btn btn-small" onClick={() => setConfirmCancel(null)}>
            No
          </button>
        </div>
      )}
      <div className="columns">
        {COLUMNS.map((s) => {
          const list = orders.filter((o) => o.status === s);
          return (
            <section key={s} className="column" aria-label={STATUS_LABELS[s]}>
              <h2>
                {STATUS_LABELS[s]} <span className="count">{list.length}</span>
              </h2>
              {list.length === 0 && <p className="muted">Nada por aquí.</p>}
              {list.map((o) => (
                <Ticket key={o.id} o={o} busy={busy === o.id} onMove={(to) => move(o.id, to)} />
              ))}
            </section>
          );
        })}
      </div>
      {done.length > 0 && (
        <details className="done">
          <summary>Entregados y cancelados ({done.length})</summary>
          <ul>
            {done.map((o) => (
              <li key={o.id}>
                {o.id}: {STATUS_LABELS[o.status]}, {formatMoney(o.total)}, {o.customerName}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

export function KitchenPage() {
  const api = useApi();
  const [pin, setPin] = useState(() => {
    try {
      return sessionStorage.getItem(PIN_KEY) ?? '';
    } catch {
      return '';
    }
  });
  const [draft, setDraft] = useState('');

  const login = (e: FormEvent) => {
    e.preventDefault();
    try {
      sessionStorage.setItem(PIN_KEY, draft);
    } catch {
      /* sin almacenamiento */
    }
    setPin(draft);
  };
  const logout = () => {
    try {
      sessionStorage.removeItem(PIN_KEY);
    } catch {
      /* sin almacenamiento */
    }
    setPin('');
    setDraft('');
  };

  if (pin) return <Board pin={pin} onLogout={logout} />;

  return (
    <form className="wrap page narrow" onSubmit={login}>
      <h1>Panel de cocina</h1>
      <p className="lead-dark">Aquí la cocina ve los pedidos que entran y los avanza hasta la entrega.</p>
      <div className="field">
        <label htmlFor="pin">PIN de cocina</label>
        <input id="pin" type="password" value={draft} onChange={(e) => setDraft(e.target.value)} autoComplete="off" />
      </div>
      {api.demo && <p className="muted">En esta vista previa el PIN es {DEMO_PIN}.</p>}
      <button type="submit" className="btn btn-primary" disabled={!draft}>
        Entrar
      </button>
    </form>
  );
}
