import type { Category, Coupon, DeliveryZone, MenuResponse, OptionGroup, Product, SpecialHours } from './types.js';

// Precios de ejemplo en centavos de dólar. Cámbialos cuando tengas tus costos reales.

export const CATEGORIES: Category[] = [
  { id: 'conos', name: 'Conos', blurb: 'Para comer con una mano. El cono va encajado en tu bebida.' },
  { id: 'canastas', name: 'Canastas', blurb: 'Camarón brosterizado para uno, para dos o para toda la oficina.' },
  { id: 'combos', name: 'Combos', blurb: 'Almuerzo completo con bebida incluida.' },
  { id: 'acompanantes', name: 'Acompañantes', blurb: 'Lo que va al lado de la canasta.' },
  { id: 'salsas', name: 'Salsas extra', blurb: 'Hechas en casa, en vasito de 2 oz.' },
  { id: 'bebidas', name: 'Bebidas', blurb: 'Bien frías.' },
  { id: 'postres', name: 'Postres', blurb: 'Para cerrar.' },
];

const SAUCE_CHOICES = [
  { id: 'tartara', name: 'Tártara', priceDelta: 0 },
  { id: 'aji', name: 'Ají de la casa', priceDelta: 0 },
  { id: 'maracuya', name: 'Maracuyá picante', priceDelta: 0 },
  { id: 'ajo', name: 'Ajo y limón', priceDelta: 0 },
];

const sauces = (count: number): OptionGroup => ({
  id: 'salsas',
  name: count === 1 ? 'Elige tu salsa' : `Elige hasta ${count} salsas`,
  min: 1,
  max: count,
  choices: SAUCE_CHOICES,
});

/**
 * "Estilo de la casa": el menú no tan secreto. Es opcional (min 0) y cambia cómo sale el camarón.
 * Los ids se usan en la página /secreto para abrir un producto con el estilo ya elegido.
 */
export const HOUSE_STYLES = [
  { id: 'banado-aji', name: 'Bañado en ají', priceDelta: 50, blurb: 'Sale de la freidora directo a una capa de ají de la casa. Pica, pero rico.' },
  { id: 'ajillo', name: 'Al ajillo', priceDelta: 50, blurb: 'Ajo dorado, perejil y limón por encima, todavía crocante.' },
  { id: 'maracuya-glaseado', name: 'Glaseado de maracuyá', priceDelta: 75, blurb: 'Dulce, ácido y un toque de ají. El favorito de los que dicen que no les gusta el picante.' },
  { id: 'doble-crocante', name: 'Doble crocante', priceDelta: 0, blurb: 'Doble pasada por el empanizado. Más costra, mismo camarón.' },
];

const houseStyle: OptionGroup = {
  id: 'estilo',
  name: 'Estilo de la casa (opcional)',
  min: 0,
  max: 1,
  choices: HOUSE_STYLES.map(({ id, name, priceDelta }) => ({ id, name, priceDelta })),
};

/** Acompañante a elegir: papas fritas, patacón o papas de patacón (verde frito en bastones). */
export const SIDE_CHOICES = [
  { id: 'papas', name: 'Papas fritas', priceDelta: 0 },
  { id: 'patacon', name: 'Patacón', priceDelta: 0 },
  { id: 'papas-patacon', name: 'Papas de patacón', priceDelta: 50 },
];

const side: OptionGroup = {
  id: 'guarnicion',
  name: 'Elige tu acompañante',
  min: 1,
  max: 1,
  choices: SIDE_CHOICES,
};

const drink: OptionGroup = {
  id: 'bebida',
  name: 'Elige tu bebida',
  min: 1,
  max: 1,
  choices: [
    { id: 'limonada', name: 'Limonada', priceDelta: 0 },
    { id: 'naranjilla', name: 'Jugo de naranjilla', priceDelta: 0 },
    { id: 'cola', name: 'Cola 500 ml', priceDelta: 0 },
    { id: 'agua', name: 'Agua sin gas', priceDelta: 0 },
  ],
};

/**
 * Foto de cada producto: `apps/web/public/fotos/<id>.webp`. Para cambiarla por una foto real,
 * reemplaza ese archivo (mismo nombre) o pon `image` en el producto con otra ruta.
 */
function withPhotos(products: Product[]): Product[] {
  return products.map((p) => ({ ...p, image: p.image ?? `fotos/${p.id}.webp` }));
}

export const PRODUCTS: Product[] = withPhotos([
  {
    id: 'cono-playero',
    categoryId: 'conos',
    name: 'Cono Playero',
    description: 'Camarón popcorn, tu acompañante y una salsa, en cono de papel que se encaja sobre tu bebida.',
    price: 349,
    pieces: 12,
    serves: '1 persona',
    tag: 'Nuevo',
    optionGroups: [
      side,
      {
        id: 'bebida',
        name: 'Elige tu bebida',
        min: 1,
        max: 1,
        choices: [
          { id: 'limonada', name: 'Limonada', priceDelta: 0 },
          { id: 'naranjilla', name: 'Jugo de naranjilla', priceDelta: 0 },
          { id: 'cola', name: 'Cola 500 ml', priceDelta: 0 },
        ],
      },
      sauces(1),
    ],
    art: { kind: 'cono', shrimp: 9 },
  },
  {
    id: 'canasta-personal',
    categoryId: 'canastas',
    name: 'Canasta Personal',
    description: '8 camarones brosterizados con tu acompañante y una salsa.',
    price: 650,
    pieces: 8,
    serves: '1 persona',
    optionGroups: [side, sauces(1), houseStyle],
    art: { kind: 'canasta', shrimp: 4 },
  },
  {
    id: 'canasta-duo',
    categoryId: 'canastas',
    name: 'Canasta Dúo',
    description: '16 camarones, acompañante grande y dos salsas.',
    price: 1250,
    pieces: 16,
    serves: '2 personas',
    optionGroups: [side, sauces(2), houseStyle],
    art: { kind: 'canasta', shrimp: 6 },
  },
  {
    id: 'canasta-familiar',
    categoryId: 'canastas',
    name: 'Canasta Familiar',
    description: '30 camarones, acompañante familiar y tres salsas.',
    price: 2290,
    pieces: 30,
    serves: '3 a 4 personas',
    tag: 'La más pedida',
    optionGroups: [side, sauces(3), houseStyle],
    art: { kind: 'canasta', shrimp: 9 },
  },
  {
    id: 'canasta-oficina',
    categoryId: 'canastas',
    name: 'Canasta Oficina',
    description: '50 camarones, tres porciones grandes de acompañante y cuatro salsas. Llega con platos y servilletas.',
    price: 3600,
    pieces: 50,
    serves: '6 personas',
    tag: 'Para la oficina',
    optionGroups: [side, sauces(4), houseStyle],
    art: { kind: 'canasta', shrimp: 12, tint: '#0B3D3A' },
  },
  {
    id: 'combo-almuerzo',
    categoryId: 'combos',
    name: 'Combo Almuerzo',
    description: '10 camarones, arroz con menestra, curtido y bebida.',
    price: 790,
    pieces: 10,
    serves: '1 persona',
    optionGroups: [drink, sauces(1), houseStyle],
    art: { kind: 'combo', shrimp: 5 },
  },
  {
    id: 'combo-sanduche',
    categoryId: 'combos',
    name: 'Combo Sánduche',
    description: 'Pan suave con camarón crocante, curtido y salsa de la casa. Con acompañante y bebida.',
    price: 690,
    pieces: 6,
    serves: '1 persona',
    optionGroups: [side, drink],
    art: { kind: 'sanduche' },
  },
  {
    id: 'combo-ejecutivo',
    categoryId: 'combos',
    name: 'Combo Ejecutivo x4',
    description: 'Cuatro combos almuerzo en una caja, para la reunión de mediodía.',
    price: 2990,
    pieces: 40,
    serves: '4 personas',
    tag: 'Para la oficina',
    optionGroups: [sauces(4)],
    art: { kind: 'combo', shrimp: 8, tint: '#0B3D3A' },
  },
  { id: 'papas', categoryId: 'acompanantes', name: 'Papas fritas', description: 'Porción mediana, sal de mar.', price: 175, art: { kind: 'papas' } },
  { id: 'patacon', categoryId: 'acompanantes', name: 'Patacón', description: 'Cuatro patacones crocantes.', price: 190, art: { kind: 'patacon' } },
  { id: 'papas-patacon', categoryId: 'acompanantes', name: 'Papas de patacón', description: 'Verde frito cortado en bastones, crocante por fuera.', price: 225, art: { kind: 'yuca' } },
  { id: 'curtido', categoryId: 'acompanantes', name: 'Curtido de cebolla', description: 'Cebolla, tomate y limón.', price: 125, art: { kind: 'ensalada' } },
  { id: 'arroz', categoryId: 'acompanantes', name: 'Arroz con menestra', description: 'Porción individual.', price: 150, art: { kind: 'ensalada', tint: '#8B5A2B' } },
  ...SAUCE_CHOICES.map<Product>((s) => ({
    id: `salsa-${s.id}`,
    categoryId: 'salsas',
    name: s.name,
    description: 'Vasito extra de 2 oz.',
    price: 50,
    art: { kind: 'salsa', tint: s.id === 'aji' ? '#D9381E' : s.id === 'maracuya' ? '#F4B728' : s.id === 'ajo' ? '#E9E4C9' : '#F1EBD3' },
  })),
  { id: 'limonada', categoryId: 'bebidas', name: 'Limonada', description: '500 ml, hecha al momento.', price: 150, art: { kind: 'bebida', tint: '#C9E265' } },
  { id: 'naranjilla', categoryId: 'bebidas', name: 'Jugo de naranjilla', description: '500 ml.', price: 180, art: { kind: 'bebida', tint: '#F2A33A' } },
  { id: 'cola', categoryId: 'bebidas', name: 'Cola 500 ml', description: 'Botella personal.', price: 125, art: { kind: 'bebida', tint: '#5B2C1A' } },
  { id: 'agua', categoryId: 'bebidas', name: 'Agua sin gas', description: '500 ml.', price: 90, art: { kind: 'bebida', tint: '#BFE3F2' } },
  { id: 'cocada', categoryId: 'postres', name: 'Cocada', description: 'Dulce de coco de la costa.', price: 150, art: { kind: 'postre' } },
  { id: 'helado-coco', categoryId: 'postres', name: 'Helado de coco', description: 'Vasito de 4 oz.', price: 200, art: { kind: 'postre', tint: '#FFFFFF' } },
]);

export const ZONES: DeliveryZone[] = [
  { id: 'norte', name: 'Norte', examples: 'Carolina, Iñaquito, El Batán, Quito Tenis', fee: 150 },
  { id: 'centro-norte', name: 'Centro norte', examples: 'La Mariscal, La Floresta, González Suárez', fee: 150 },
  { id: 'centro', name: 'Centro', examples: 'Centro Histórico, San Juan, El Dorado', fee: 200 },
  { id: 'norte-lejano', name: 'Norte lejano', examples: 'Carcelén, Ponceano, El Condado', fee: 250 },
  { id: 'sur', name: 'Sur', examples: 'La Magdalena, Chillogallo, Quitumbe', fee: 250 },
  { id: 'valles', name: 'Cumbayá y Tumbaco', examples: 'Cumbayá, Tumbaco, Nayón', fee: 300 },
];

export const RULES = { minOrder: 300, freeDeliveryFrom: 3000, prepMinutes: 45 };
export const HOURS = { opensAt: '11:00', closesAt: '21:00', timeZone: 'America/Guayaquil' };

// Cupones y horarios de ejemplo: cámbialos por tus promociones y feriados reales.
export const COUPONS: Coupon[] = [
  {
    code: 'OFICINA10',
    title: '10 % menos para la oficina',
    description: 'En pedidos a oficina desde $25.',
    kind: 'percent',
    value: 10,
    minSubtotal: 2500,
    deliveryType: 'oficina',
  },
  {
    code: 'CAMARON2',
    title: '$2 menos en tu pedido',
    description: 'En pedidos desde $12, a la casa o a la oficina.',
    kind: 'amount',
    value: 200,
    minSubtotal: 1200,
  },
];

export const SPECIAL_HOURS: SpecialHours[] = [
  { date: '2026-12-24', label: 'Nochebuena', opensAt: '11:00', closesAt: '17:00' },
  { date: '2026-12-25', label: 'Navidad', opensAt: null, closesAt: null },
  { date: '2026-12-31', label: 'Fin de año', opensAt: '11:00', closesAt: '18:00' },
  { date: '2027-01-01', label: 'Año Nuevo', opensAt: null, closesAt: null },
];

export function getMenu(): MenuResponse {
  return {
    categories: CATEGORIES,
    products: PRODUCTS,
    zones: ZONES,
    coupons: COUPONS,
    rules: RULES,
    hours: HOURS,
    specialHours: SPECIAL_HOURS,
  };
}

export function findCoupon(code: string): Coupon | undefined {
  const clean = code.trim().toUpperCase();
  return COUPONS.find((c) => c.code === clean);
}

export function findProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function findZone(id: string): DeliveryZone | undefined {
  return ZONES.find((z) => z.id === id);
}
