import { formatMoney, PHONE_PATTERN, type CreateOrderInput, type DeliveryType, type PaymentMethod } from '@don-camaron/shared';
import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router';
import { Summary } from '../components/Summary';
import { ApiError } from '../lib/api';
import { useApi } from '../lib/api-context';
import { useStoredState } from '../lib/hooks';
import { rememberOrder } from '../lib/last-order';
import { useCart } from '../state/cart';
import { useDelivery } from '../state/delivery';
import { useMenu } from '../state/menu';

interface Draft {
  name: string;
  phone: string;
  company: string;
  floor: string;
  address: string;
  reference: string;
  leaveAtReception: boolean;
  notes: string;
  method: PaymentMethod;
  cashFor: string;
}

const EMPTY: Draft = {
  name: '',
  phone: '',
  company: '',
  floor: '',
  address: '',
  reference: '',
  leaveAtReception: false,
  notes: '',
  method: 'efectivo',
  cashFor: '',
};

/** Revisa lo mismo que el servidor para avisar antes de enviar. El servidor igual vuelve a validar. */
type Field = keyof Draft | 'zoneId';

function check(d: Draft, type: DeliveryType, zoneId: string): Partial<Record<Field, string>> {
  const e: Partial<Record<Field, string>> = {};
  if (d.name.trim().length < 2) e.name = 'Escribe tu nombre.';
  if (!PHONE_PATTERN.test(d.phone.replace(/\s/g, ''))) e.phone = 'Usa el formato 09XXXXXXXX.';
  if (!zoneId) e.zoneId = 'Elige tu zona.';
  if (type === 'oficina' && d.company.trim().length < 2) e.company = 'Escribe la empresa o el edificio.';
  if (d.address.trim().length < 5) e.address = 'Escribe la dirección completa.';
  if (d.reference.trim().length < 3) e.reference = 'Agrega una referencia.';
  if (d.cashFor && !/^\d+([.,]\d{1,2})?$/.test(d.cashFor.trim())) e.cashFor = 'Escribe un monto, por ejemplo 20.';
  return e;
}

const toCents = (s: string) => Math.round(Number(s.trim().replace(',', '.')) * 100);

export function CheckoutPage() {
  const api = useApi();
  const { menu } = useMenu();
  const { lines, quote, dispatch } = useCart();
  const { type, zoneId, setType, setZone } = useDelivery();
  // El borrador se guarda en la sesión para no perder lo escrito si recargas la página.
  const [d, setD] = useStoredState<Draft>('don-camaron:checkout', EMPTY, 'session');
  const [touched, setTouched] = useState(false);
  const [sending, setSending] = useState(false);
  const [serverErrors, setServerErrors] = useState<string[]>([]);
  const [placedId, setPlacedId] = useState<string | null>(null);

  // Primero revisamos si ya se hizo el pedido: al vaciar el carrito no queremos volver al carrito.
  if (placedId) return <Navigate to={`/pedido/${placedId}`} replace state={{ justPlaced: true }} />;
  if (!lines.length) return <Navigate to="/carrito" replace />;

  const q = quote(zoneId || undefined, type);
  const errors = check(d, type, zoneId);
  const show = (k: Field) => (touched ? errors[k] : undefined);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((prev) => ({ ...prev, [k]: v }));
  const cashShort = d.method === 'efectivo' && d.cashFor && !errors.cashFor && toCents(d.cashFor) < q.total;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    setServerErrors([]);
    if (Object.keys(errors).length || cashShort || !q.meetsMinimum) return;

    const input: CreateOrderInput = {
      customer: { name: d.name.trim(), phone: d.phone.replace(/\s/g, '') },
      delivery: {
        type,
        zoneId,
        address: d.address.trim(),
        reference: d.reference.trim(),
        ...(type === 'oficina' ? { company: d.company.trim(), floor: d.floor.trim() || undefined, leaveAtReception: d.leaveAtReception } : {}),
      },
      items: lines.map(({ productId, quantity, selections }) => ({ productId, quantity, selections })),
      notes: d.notes.trim() || undefined,
      ...(q.couponCode ? { couponCode: q.couponCode } : {}),
      payment: { method: d.method, ...(d.method === 'efectivo' && d.cashFor ? { cashFor: toCents(d.cashFor) } : {}) },
    };

    setSending(true);
    try {
      const order = await api.createOrder(input);
      rememberOrder(order.id);
      setPlacedId(order.id);
      dispatch({ type: 'clear' });
      setD({ ...EMPTY, name: d.name, phone: d.phone, company: d.company, floor: d.floor, address: d.address, reference: d.reference });
    } catch (err) {
      setServerErrors(err instanceof ApiError ? err.messages : ['Algo salió mal. Inténtalo otra vez.']);
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="wrap page two-col" onSubmit={submit} noValidate>
      <section>
        <h1 className="page-title">¿A dónde te lo llevamos?</h1>

        <div className="segmented" role="radiogroup" aria-label="Tipo de entrega">
          {(['oficina', 'casa'] as const).map((t) => (
            <label key={t} className={type === t ? 'is-on' : ''}>
              <input type="radio" name="type" value={t} checked={type === t} onChange={() => setType(t)} />
              {t === 'oficina' ? 'Oficina' : 'Casa'}
            </label>
          ))}
        </div>

        <div className="fields">
          <Field id="zoneId" label="Zona" error={show('zoneId')} wide>
            <select id="zoneId" value={zoneId} onChange={(e) => setZone(e.target.value)}>
              <option value="">Elige tu zona</option>
              {menu?.zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name}: {z.examples} ({formatMoney(z.fee)})
                </option>
              ))}
            </select>
          </Field>
          {type === 'oficina' && (
            <>
              <Field id="company" label="Empresa o edificio" error={show('company')}>
                <input id="company" value={d.company} onChange={(e) => set('company', e.target.value)} autoComplete="organization" />
              </Field>
              <Field id="floor" label="Piso y oficina (opcional)">
                <input id="floor" value={d.floor} onChange={(e) => set('floor', e.target.value)} placeholder="Piso 8, oficina 803" />
              </Field>
            </>
          )}
          <Field id="address" label="Dirección" error={show('address')} wide>
            <input id="address" value={d.address} onChange={(e) => set('address', e.target.value)} autoComplete="street-address" placeholder="Calle principal, número y calle secundaria" />
          </Field>
          <Field id="reference" label="Referencia" error={show('reference')} wide>
            <input id="reference" value={d.reference} onChange={(e) => set('reference', e.target.value)} placeholder="Frente al parque, edificio de ladrillo" />
          </Field>
          {type === 'oficina' && (
            <label className="check wide">
              <input type="checkbox" checked={d.leaveAtReception} onChange={(e) => set('leaveAtReception', e.target.checked)} />
              Pueden dejarlo en recepción
            </label>
          )}
          <Field id="name" label="Tu nombre" error={show('name')}>
            <input id="name" value={d.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" />
          </Field>
          <Field id="phone" label="Celular" error={show('phone')}>
            <input id="phone" value={d.phone} onChange={(e) => set('phone', e.target.value)} inputMode="tel" autoComplete="tel" placeholder="09XXXXXXXX" />
          </Field>
          <Field id="notes" label="Notas para la cocina o el repartidor (opcional)" wide>
            <textarea id="notes" rows={2} value={d.notes} maxLength={300} onChange={(e) => set('notes', e.target.value)} />
          </Field>
        </div>

        <h2 className="sub">Pago</h2>
        <div className="pay">
          <label className={d.method === 'efectivo' ? 'pay-opt is-on' : 'pay-opt'}>
            <input type="radio" name="method" checked={d.method === 'efectivo'} onChange={() => set('method', 'efectivo')} />
            <span>
              <strong>Efectivo al recibir</strong>
              <small>El repartidor lleva cambio.</small>
            </span>
          </label>
          <label className={d.method === 'prueba' ? 'pay-opt is-on' : 'pay-opt'}>
            <input type="radio" name="method" checked={d.method === 'prueba'} onChange={() => set('method', 'prueba')} />
            <span>
              <strong>Pago de prueba</strong>
              <small>Simula un pago en línea. No se cobra nada.</small>
            </span>
          </label>
        </div>
        {d.method === 'efectivo' && (
          <div className="fields">
            <Field id="cashFor" label="¿Con cuánto pagas? (opcional)" error={show('cashFor') ?? (cashShort ? 'No cubre el total.' : undefined)}>
              <input id="cashFor" value={d.cashFor} onChange={(e) => set('cashFor', e.target.value)} inputMode="decimal" placeholder="20" />
            </Field>
          </div>
        )}
      </section>

      <aside className="panel">
        <h2 className="sub">Tu pedido</h2>
        <ul className="mini-lines">
          {q.lines.map((l, i) => (
            <li key={i}>
              <span>
                {l.quantity} × {l.name}
                {l.label && <small>{l.label}</small>}
              </span>
              <span>{formatMoney(l.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <Summary q={q} zoneChosen={!!zoneId} couponError={q.couponError} />
        {serverErrors.length > 0 && (
          <div className="error-box" role="alert">
            {serverErrors.map((m) => (
              <p key={m}>{m}</p>
            ))}
          </div>
        )}
        {touched && Object.keys(errors).length > 0 && <p className="error-text">Revisa los campos marcados.</p>}
        <button type="submit" className="btn btn-primary btn-block" disabled={sending}>
          {sending ? 'Enviando tu pedido…' : `Hacer pedido por ${formatMoney(q.total)}`}
        </button>
        <Link to="/carrito" className="link-btn">
          Volver al carrito
        </Link>
      </aside>
    </form>
  );
}

function Field({ id, label, error, wide, children }: { id: string; label: string; error?: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className={`field${wide ? ' wide' : ''}${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}
