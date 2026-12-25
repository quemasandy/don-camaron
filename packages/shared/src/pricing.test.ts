import { describe, expect, it } from 'vitest';
import { canTransition, couponDiscount, isOpen, lineKey, PricingError, priceLine, quote, upcomingSpecialHours } from './pricing.js';

describe('priceLine', () => {
  it('suma el recargo de una opción', () => {
    const line = priceLine({ productId: 'canasta-personal', quantity: 2, selections: { guarnicion: ['papas-patacon'], salsas: ['aji'] } });
    expect(line.unitPrice).toBe(700);
    expect(line.lineTotal).toBe(1400);
    expect(line.label).toBe('Papas de patacón, Ají de la casa');
  });

  it('rechaza más salsas de las permitidas', () => {
    expect(() =>
      priceLine({ productId: 'canasta-personal', quantity: 1, selections: { guarnicion: ['papas'], salsas: ['aji', 'ajo'] } }),
    ).toThrow(PricingError);
  });

  it('rechaza un grupo obligatorio vacío', () => {
    expect(() => priceLine({ productId: 'combo-sanduche', quantity: 1, selections: {} })).toThrow(/acompañante/i);
  });

  it('rechaza productos y cantidades que no existen', () => {
    expect(() => priceLine({ productId: 'langosta', quantity: 1, selections: {} })).toThrow(PricingError);
    expect(() => priceLine({ productId: 'papas', quantity: 0, selections: {} })).toThrow(PricingError);
    expect(() => priceLine({ productId: 'papas', quantity: 1.5, selections: {} })).toThrow(PricingError);
  });
});

describe('quote', () => {
  it('cobra el envío de la zona', () => {
    const q = quote([{ productId: 'canasta-duo', quantity: 1, selections: { guarnicion: ['papas'], salsas: ['aji', 'tartara'] } }], 'norte');
    expect(q).toMatchObject({ subtotal: 1250, discount: 0, deliveryFee: 150, total: 1400, meetsMinimum: true });
  });

  it('da envío gratis desde $30', () => {
    const q = quote([{ productId: 'canasta-oficina', quantity: 1, selections: { guarnicion: ['papas'], salsas: ['aji'] } }], 'valles');
    expect(q.deliveryFee).toBe(0);
    expect(q.total).toBe(3600);
  });

  it('rechaza una zona sin cobertura aunque el envío sea gratis', () => {
    expect(() => quote([{ productId: 'canasta-oficina', quantity: 1, selections: { guarnicion: ['papas'], salsas: ['aji'] } }], 'guayaquil')).toThrow(PricingError);
  });

  it('marca cuando no llega al mínimo', () => {
    expect(quote([{ productId: 'agua', quantity: 1, selections: {} }], 'norte').meetsMinimum).toBe(false);
  });
});

describe('cono y acompañantes', () => {
  const cono = (guarnicion: string) => ({ productId: 'cono-playero', quantity: 1, selections: { guarnicion: [guarnicion], bebida: ['limonada'], salsas: ['aji'] } });

  it('deja elegir papas fritas, patacón o papas de patacón', () => {
    expect(priceLine(cono('papas')).unitPrice).toBe(349);
    expect(priceLine(cono('patacon')).label).toContain('Patacón');
    expect(priceLine(cono('papas-patacon')).unitPrice).toBe(399);
  });

  it('no ofrece chifles', () => {
    expect(() => priceLine(cono('chifles'))).toThrow(PricingError);
  });

  it('alcanza el pedido mínimo con un solo cono', () => {
    expect(quote([cono('papas')], 'norte').meetsMinimum).toBe(true);
  });
});

describe('cupones', () => {
  const office = [{ productId: 'canasta-oficina', quantity: 1, selections: { guarnicion: ['papas'], salsas: ['aji'] } }];

  it('aplica un porcentaje a pedidos de oficina', () => {
    const q = quote(office, 'norte', { couponCode: 'oficina10', deliveryType: 'oficina' });
    expect(q).toMatchObject({ subtotal: 3600, discount: 360, couponCode: 'OFICINA10', deliveryFee: 0, total: 3240 });
  });

  it('rechaza el cupón de oficina para la casa y bajo el mínimo', () => {
    expect(() => quote(office, 'norte', { couponCode: 'OFICINA10', deliveryType: 'casa' })).toThrow(/solo para pedidos a oficina/);
    expect(() => couponDiscount('CAMARON2', 900)).toThrow(/aplica desde/);
    expect(() => couponDiscount('NOEXISTE', 5000)).toThrow(/no existe/);
  });

  it('descuenta un monto fijo', () => {
    expect(couponDiscount('CAMARON2', 1500)).toEqual({ code: 'CAMARON2', discount: 200 });
  });

  it('el estilo de la casa es opcional y suma su recargo', () => {
    expect(priceLine({ productId: 'canasta-duo', quantity: 1, selections: { guarnicion: ['papas'], salsas: ['aji'] } }).unitPrice).toBe(1250);
    expect(
      priceLine({ productId: 'canasta-duo', quantity: 1, selections: { guarnicion: ['papas'], salsas: ['aji'], estilo: ['banado-aji'] } }).unitPrice,
    ).toBe(1300);
  });
});

describe('estados y utilidades', () => {
  it('solo permite avanzar en orden', () => {
    expect(canTransition('recibido', 'en_cocina')).toBe(true);
    expect(canTransition('recibido', 'entregado')).toBe(false);
    expect(canTransition('en_camino', 'cancelado')).toBe(false);
  });

  it('junta líneas iguales aunque las opciones vengan en otro orden', () => {
    expect(lineKey({ productId: 'x', selections: { a: ['2', '1'], b: [] } })).toBe(
      lineKey({ productId: 'x', selections: { b: [], a: ['1', '2'] } }),
    );
  });

  it('usa la hora de Ecuador para el horario', () => {
    expect(isOpen(new Date('2026-12-23T17:00:00Z'))).toBe(true); // 12:00 en Quito
    expect(isOpen(new Date('2026-12-23T03:00:00Z'))).toBe(false); // 22:00 del 22 en Quito
  });

  it('respeta los horarios especiales', () => {
    expect(isOpen(new Date('2026-12-24T22:30:00Z'))).toBe(false); // Nochebuena cierra a las 17:00; son las 17:30
    expect(isOpen(new Date('2026-12-24T20:30:00Z'))).toBe(true); // 15:30 en Quito
    expect(isOpen(new Date('2026-12-25T17:00:00Z'))).toBe(false); // Navidad cerrado
    expect(upcomingSpecialHours(new Date('2026-12-22T15:00:00Z'), 3).map((s) => s.date)).toEqual(['2026-12-24', '2026-12-25']);
  });
});
