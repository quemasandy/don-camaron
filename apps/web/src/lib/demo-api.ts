import {
  canTransition,
  findZone,
  getMenu,
  PHONE_PATTERN,
  PricingError,
  quote,
  RULES,
  STATUS_LABELS,
  type CreateOrderInput,
  type KitchenOrder,
} from '@don-camaron/shared';
import { ApiError, type Api } from './api';

/** PIN del panel de cocina en la demo. No es un secreto: la demo no tiene servidor. */
export const DEMO_PIN = '123456';
const KEY = 'don-camaron:demo-orders';
const wait = () => new Promise((r) => setTimeout(r, 250));

function load(): KitchenOrder[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as KitchenOrder[];
  } catch {
    return [];
  }
}
function save(orders: KitchenOrder[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(orders));
  } catch {
    // Sin almacenamiento la demo sigue funcionando mientras la página esté abierta.
  }
}
let memory: KitchenOrder[] | null = null;
const all = () => (memory ??= load());
const persist = () => save(all());

const code = () => {
  const abc = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  return 'DC-' + Array.from({ length: 8 }, () => abc[Math.floor(Math.random() * abc.length)]).join('');
};

function toTracking(o: KitchenOrder) {
  const { customerName: _n, customerPhone: _p, address: _a, reference: _r, company: _c, floor: _f, leaveAtReception: _l, notes: _no, cashFor: _cf, ...pub } = o;
  return pub;
}

function validate(input: CreateOrderInput): string[] {
  const errors: string[] = [];
  if ((input.customer.name ?? '').trim().length < 2) errors.push('Escribe tu nombre.');
  if (!PHONE_PATTERN.test(input.customer.phone ?? '')) errors.push('El celular debe tener el formato 09XXXXXXXX.');
  if ((input.delivery.address ?? '').trim().length < 5) errors.push('Escribe la dirección completa.');
  if ((input.delivery.reference ?? '').trim().length < 3) errors.push('Agrega una referencia para el repartidor.');
  if (input.delivery.type === 'oficina' && (input.delivery.company ?? '').trim().length < 2)
    errors.push('Escribe el nombre de la empresa o del edificio.');
  if (!input.delivery.zoneId) errors.push('Elige tu zona.');
  if (!input.items.length) errors.push('El carrito está vacío.');
  return errors;
}

/** Imita a la API de NestJS dentro del navegador, con las mismas reglas de precios del paquete compartido. */
export function demoApi(): Api {
  return {
    demo: true,
    async getMenu() {
      await wait();
      return getMenu();
    },
    async createOrder(input) {
      await wait();
      const errors = validate(input);
      if (errors.length) throw new ApiError(400, errors);
      let q;
      try {
        q = quote(input.items, input.delivery.zoneId, { couponCode: input.couponCode, deliveryType: input.delivery.type });
      } catch (e) {
        if (e instanceof PricingError) throw new ApiError(400, [e.message]);
        throw e;
      }
      if (!q.meetsMinimum) throw new ApiError(400, [`El pedido mínimo es de $${(RULES.minOrder / 100).toFixed(2)}.`]);
      if (input.payment.method === 'efectivo' && input.payment.cashFor != null && input.payment.cashFor < q.total)
        throw new ApiError(400, ['El efectivo con el que pagas no cubre el total.']);

      const now = new Date();
      const isOffice = input.delivery.type === 'oficina';
      const order: KitchenOrder = {
        id: code(),
        status: 'recibido',
        firstName: input.customer.name.trim().split(/\s+/)[0],
        deliveryType: input.delivery.type,
        zoneName: findZone(input.delivery.zoneId)?.name ?? input.delivery.zoneId,
        items: q.lines.map((l) => ({ name: l.name, quantity: l.quantity, label: l.label, lineTotal: l.lineTotal })),
        subtotal: q.subtotal,
        discount: q.discount,
        couponCode: q.couponCode,
        deliveryFee: q.deliveryFee,
        total: q.total,
        paymentMethod: input.payment.method,
        createdAt: now.toISOString(),
        estimatedAt: new Date(now.getTime() + RULES.prepMinutes * 60_000).toISOString(),
        events: [{ status: 'recibido', at: now.toISOString() }],
        customerName: input.customer.name.trim(),
        customerPhone: input.customer.phone,
        address: input.delivery.address.trim(),
        reference: input.delivery.reference.trim(),
        company: isOffice ? (input.delivery.company?.trim() ?? null) : null,
        floor: input.delivery.floor?.trim() || null,
        leaveAtReception: isOffice && !!input.delivery.leaveAtReception,
        notes: input.notes?.trim() || null,
        cashFor: input.payment.method === 'efectivo' ? (input.payment.cashFor ?? null) : null,
      };
      all().push(order);
      persist();
      return toTracking(order);
    },
    async getOrder(id) {
      await wait();
      const o = all().find((x) => x.id === id.toUpperCase());
      if (!o) throw new ApiError(404, [`No encontramos el pedido ${id}.`]);
      return toTracking(o);
    },
    async listKitchen(pin) {
      await wait();
      if (pin !== DEMO_PIN) throw new ApiError(401, ['PIN de cocina incorrecto.']);
      memory = load(); // otra pestaña pudo crear pedidos
      return [...all()];
    },
    async setStatus(pin, id, status) {
      await wait();
      if (pin !== DEMO_PIN) throw new ApiError(401, ['PIN de cocina incorrecto.']);
      memory = load();
      const o = all().find((x) => x.id === id);
      if (!o) throw new ApiError(404, [`No encontramos el pedido ${id}.`]);
      if (!canTransition(o.status, status))
        throw new ApiError(409, [`Un pedido ${STATUS_LABELS[o.status].toLowerCase()} no puede pasar a ${STATUS_LABELS[status].toLowerCase()}.`]);
      o.status = status;
      o.events.push({ status, at: new Date().toISOString() });
      persist();
      return { ...o };
    },
  };
}
