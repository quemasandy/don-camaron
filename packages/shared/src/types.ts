export type DeliveryType = 'oficina' | 'casa';
export type PaymentMethod = 'efectivo' | 'prueba';

/** Todos los montos van en centavos de dólar (enteros) para evitar errores de redondeo. */
export type Cents = number;

export type CategoryId =
  | 'conos'
  | 'canastas'
  | 'combos'
  | 'acompanantes'
  | 'salsas'
  | 'bebidas'
  | 'postres';

export interface Category {
  id: CategoryId;
  name: string;
  blurb: string;
}

export interface Choice {
  id: string;
  name: string;
  /** Lo que suma (o resta) esta opción al precio base. */
  priceDelta: Cents;
}

export interface OptionGroup {
  id: string;
  name: string;
  /** Cuántas opciones hay que elegir como mínimo y como máximo. */
  min: number;
  max: number;
  choices: Choice[];
}

/** Qué dibujo usa el producto en la web. */
export type ArtKind = 'canasta' | 'cono' | 'combo' | 'sanduche' | 'papas' | 'patacon' | 'yuca' | 'salsa' | 'bebida' | 'postre' | 'ensalada';

export interface Product {
  id: string;
  categoryId: CategoryId;
  name: string;
  description: string;
  price: Cents;
  /** Cuántos camarones trae, si aplica. */
  pieces?: number;
  serves?: string;
  tag?: string;
  optionGroups?: OptionGroup[];
  /** Foto del producto, relativa a apps/web/public (por ejemplo "fotos/canasta-duo.jpg"). Si no hay, se usa la ilustración. */
  image?: string;
  art: { kind: ArtKind; shrimp?: number; tint?: string };
}

export interface DeliveryZone {
  id: string;
  name: string;
  examples: string;
  fee: Cents;
}

export interface Coupon {
  code: string;
  title: string;
  description: string;
  /** Descuento en porcentaje (10 = 10 %) o monto fijo en centavos. */
  kind: 'percent' | 'amount';
  value: number;
  minSubtotal: Cents;
  /** Si solo vale para un tipo de entrega. */
  deliveryType?: DeliveryType;
}

export interface SpecialHours {
  /** Fecha en hora de Ecuador, AAAA-MM-DD */
  date: string;
  label: string;
  /** null = cerrado todo el día */
  opensAt: string | null;
  closesAt: string | null;
}

export interface MenuResponse {
  categories: Category[];
  products: Product[];
  zones: DeliveryZone[];
  coupons: Coupon[];
  rules: { minOrder: Cents; freeDeliveryFrom: Cents; prepMinutes: number };
  hours: { opensAt: string; closesAt: string; timeZone: string };
  specialHours: SpecialHours[];
}

/** Lo que el navegador envía por cada línea del carrito: nunca precios. */
export interface CartLineInput {
  productId: string;
  quantity: number;
  /** groupId -> ids de opciones elegidas */
  selections: Record<string, string[]>;
}

export interface PricedLine extends CartLineInput {
  name: string;
  /** Resumen legible de las opciones, por ejemplo "Tártara, Ají de la casa". */
  label: string;
  unitPrice: Cents;
  lineTotal: Cents;
}

export interface Quote {
  lines: PricedLine[];
  subtotal: Cents;
  discount: Cents;
  couponCode: string | null;
  deliveryFee: Cents;
  total: Cents;
  meetsMinimum: boolean;
}

export const ORDER_STATUSES = ['recibido', 'en_cocina', 'en_camino', 'entregado', 'cancelado'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];


export interface CreateOrderInput {
  customer: { name: string; phone: string };
  delivery: {
    type: DeliveryType;
    zoneId: string;
    address: string;
    reference: string;
    company?: string;
    floor?: string;
    leaveAtReception?: boolean;
  };
  items: CartLineInput[];
  notes?: string;
  couponCode?: string;
  payment: { method: PaymentMethod; cashFor?: Cents };
}

/** Vista pública de un pedido: sin teléfono ni dirección completa. */
export interface OrderTracking {
  id: string;
  status: OrderStatus;
  firstName: string;
  deliveryType: DeliveryType;
  zoneName: string;
  items: Array<{ name: string; quantity: number; label: string; lineTotal: Cents }>;
  subtotal: Cents;
  discount: Cents;
  couponCode: string | null;
  deliveryFee: Cents;
  total: Cents;
  paymentMethod: PaymentMethod;
  createdAt: string;
  estimatedAt: string;
  events: Array<{ status: OrderStatus; at: string }>;
}

/** Vista completa para la cocina y el repartidor. */
export interface KitchenOrder extends OrderTracking {
  customerName: string;
  customerPhone: string;
  address: string;
  reference: string;
  company: string | null;
  floor: string | null;
  leaveAtReception: boolean;
  notes: string | null;
  cashFor: Cents | null;
}
