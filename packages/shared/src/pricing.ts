import { findCoupon, findProduct, findZone, HOURS, RULES, SPECIAL_HOURS } from './catalog.js';
import type { CartLineInput, Cents, DeliveryType, OrderStatus, PricedLine, Product, Quote, SpecialHours } from './types.js';

export const MAX_QUANTITY = 20;

export class PricingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PricingError';
  }
}

/** Opciones por defecto de un producto: la primera opción de cada grupo obligatorio. */
export function defaultSelections(product: Product): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const g of product.optionGroups ?? []) {
    out[g.id] = g.choices.slice(0, g.min).map((c) => c.id);
  }
  return out;
}

/** Valida las opciones elegidas y calcula el precio de una línea. Lanza PricingError si algo no cuadra. */
export function priceLine(input: CartLineInput): PricedLine {
  const product = findProduct(input.productId);
  if (!product) throw new PricingError(`El producto "${input.productId}" no existe.`);
  if (!Number.isInteger(input.quantity) || input.quantity < 1 || input.quantity > MAX_QUANTITY) {
    throw new PricingError(`La cantidad de ${product.name} debe estar entre 1 y ${MAX_QUANTITY}.`);
  }

  const groups = product.optionGroups ?? [];
  const selections = input.selections ?? {};
  for (const key of Object.keys(selections)) {
    if (!groups.some((g) => g.id === key)) {
      throw new PricingError(`${product.name} no tiene la opción "${key}".`);
    }
  }

  let unitPrice: Cents = product.price;
  const labels: string[] = [];
  for (const group of groups) {
    const chosen = selections[group.id] ?? [];
    if (new Set(chosen).size !== chosen.length) {
      throw new PricingError(`Hay opciones repetidas en "${group.name}".`);
    }
    if (chosen.length < group.min || chosen.length > group.max) {
      throw new PricingError(
        group.min === group.max
          ? `En "${group.name}" de ${product.name} elige ${group.min}.`
          : `En "${group.name}" de ${product.name} elige entre ${group.min} y ${group.max}.`,
      );
    }
    for (const id of chosen) {
      const choice = group.choices.find((c) => c.id === id);
      if (!choice) throw new PricingError(`"${id}" no es una opción de "${group.name}".`);
      unitPrice += choice.priceDelta;
      labels.push(choice.name);
    }
  }

  return {
    productId: product.id,
    quantity: input.quantity,
    selections: Object.fromEntries(groups.map((g) => [g.id, selections[g.id] ?? []])),
    name: product.name,
    label: labels.join(', '),
    unitPrice,
    lineTotal: unitPrice * input.quantity,
  };
}

export function deliveryFeeFor(zoneId: string | undefined, subtotal: Cents): Cents {
  // Primero la cobertura: el envío gratis no puede hacer pasar una zona a la que no llegamos.
  const zone = zoneId ? findZone(zoneId) : undefined;
  if (zoneId && !zone) throw new PricingError(`No llegamos a la zona "${zoneId}" todavía.`);
  if (subtotal >= RULES.freeDeliveryFrom) return 0;
  return zone ? zone.fee : 0;
}

/** Descuento de un cupón. Lanza PricingError con un mensaje claro si no aplica. */
export function couponDiscount(code: string, subtotal: Cents, deliveryType?: DeliveryType): { code: string; discount: Cents } {
  const coupon = findCoupon(code);
  if (!coupon) throw new PricingError(`El código ${code.trim().toUpperCase()} no existe o ya terminó.`);
  if (coupon.deliveryType && deliveryType && coupon.deliveryType !== deliveryType) {
    throw new PricingError(`El código ${coupon.code} es solo para pedidos a ${coupon.deliveryType}.`);
  }
  if (subtotal < coupon.minSubtotal) {
    throw new PricingError(`El código ${coupon.code} aplica desde ${formatMoney(coupon.minSubtotal)}.`);
  }
  const raw = coupon.kind === 'percent' ? Math.round((subtotal * coupon.value) / 100) : coupon.value;
  return { code: coupon.code, discount: Math.min(raw, subtotal) };
}

export interface QuoteOptions {
  couponCode?: string;
  deliveryType?: DeliveryType;
}

/** Calcula el total de un carrito. El servidor llama a esto mismo al crear el pedido. */
export function quote(lines: CartLineInput[], zoneId?: string, opts: QuoteOptions = {}): Quote {
  const priced = lines.map(priceLine);
  const subtotal = priced.reduce((sum, l) => sum + l.lineTotal, 0);
  // El envío gratis y el mínimo se miden sobre el subtotal, antes del descuento.
  const deliveryFee = priced.length ? deliveryFeeFor(zoneId, subtotal) : 0;
  const applied = opts.couponCode ? couponDiscount(opts.couponCode, subtotal, opts.deliveryType) : null;
  const discount = applied?.discount ?? 0;
  return {
    lines: priced,
    subtotal,
    discount,
    couponCode: applied?.code ?? null,
    deliveryFee,
    total: subtotal - discount + deliveryFee,
    meetsMinimum: subtotal >= RULES.minOrder,
  };
}

/** Clave estable para juntar en el carrito dos líneas del mismo producto con las mismas opciones. */
export function lineKey(line: Pick<CartLineInput, 'productId' | 'selections'>): string {
  const sel = Object.keys(line.selections)
    .sort()
    .map((k) => `${k}=${[...line.selections[k]].sort().join('+')}`)
    .join('&');
  return `${line.productId}?${sel}`;
}

export function formatMoney(cents: Cents): string {
  return new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' }).format(cents / 100);
}

export const STATUS_LABELS: Record<OrderStatus, string> = {
  recibido: 'Recibido',
  en_cocina: 'En cocina',
  en_camino: 'En camino',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
};

/** Pasos que puede dar la cocina desde cada estado. */
export const NEXT_STATUS: Record<OrderStatus, OrderStatus[]> = {
  recibido: ['en_cocina', 'cancelado'],
  en_cocina: ['en_camino', 'cancelado'],
  en_camino: ['entregado'],
  entregado: [],
  cancelado: [],
};

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return NEXT_STATUS[from].includes(to);
}

function partsInZone(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '00';
  return { day: `${get('year')}-${get('month')}-${get('day')}`, minutes: Number(get('hour')) * 60 + Number(get('minute')) };
}

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** El horario de un día: el especial si lo hay, si no el normal. */
export function hoursFor(date: Date = new Date(), hours = HOURS, special: SpecialHours[] = SPECIAL_HOURS) {
  const { day } = partsInZone(date, hours.timeZone);
  const s = special.find((x) => x.date === day);
  return s ? { opensAt: s.opensAt, closesAt: s.closesAt, special: s } : { opensAt: hours.opensAt, closesAt: hours.closesAt, special: null };
}

export function isOpen(date: Date = new Date(), hours = HOURS, special: SpecialHours[] = SPECIAL_HOURS): boolean {
  const today = hoursFor(date, hours, special);
  if (!today.opensAt || !today.closesAt) return false;
  const now = partsInZone(date, hours.timeZone).minutes;
  return now >= toMinutes(today.opensAt) && now < toMinutes(today.closesAt);
}

/** Horarios especiales de hoy y de los próximos días, para el aviso de la portada. */
export function upcomingSpecialHours(date: Date = new Date(), days = 7, special: SpecialHours[] = SPECIAL_HOURS, timeZone = HOURS.timeZone) {
  const today = partsInZone(date, timeZone).day;
  const last = partsInZone(new Date(date.getTime() + days * 86_400_000), timeZone).day;
  return special.filter((s) => s.date >= today && s.date <= last);
}

/** Celular de Ecuador: 09XXXXXXXX o +5939XXXXXXXX. */
export const PHONE_PATTERN = /^(?:09\d{8}|\+5939\d{8})$/;
