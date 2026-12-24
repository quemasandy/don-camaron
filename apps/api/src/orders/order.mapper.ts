import { findZone, type KitchenOrder, type OrderTracking } from '@don-camaron/shared';
import type { Order, OrderEvent, OrderItem } from '../generated/prisma/client.js';

export type OrderWithRelations = Order & { items: OrderItem[]; events: OrderEvent[] };

/** Lo que puede ver cualquiera que tenga el código del pedido: sin teléfono ni dirección. */
export function toTracking(o: OrderWithRelations): OrderTracking {
  return {
    id: o.id,
    status: o.status,
    firstName: o.customerName.trim().split(/\s+/)[0],
    deliveryType: o.deliveryType,
    zoneName: findZone(o.zoneId)?.name ?? o.zoneId,
    items: o.items.map((i) => ({ name: i.name, quantity: i.quantity, label: i.label, lineTotal: i.lineTotal })),
    subtotal: o.subtotal,
    discount: o.discount,
    couponCode: o.couponCode,
    deliveryFee: o.deliveryFee,
    total: o.total,
    paymentMethod: o.paymentMethod,
    createdAt: o.createdAt.toISOString(),
    estimatedAt: o.estimatedAt.toISOString(),
    events: o.events.map((e) => ({ status: e.status, at: e.at.toISOString() })),
  };
}

/** Todo lo que la cocina y el repartidor necesitan. */
export function toKitchen(o: OrderWithRelations): KitchenOrder {
  return {
    ...toTracking(o),
    customerName: o.customerName,
    customerPhone: o.customerPhone,
    address: o.address,
    reference: o.reference,
    company: o.company,
    floor: o.floor,
    leaveAtReception: o.leaveAtReception,
    notes: o.notes,
    cashFor: o.cashFor,
  };
}
