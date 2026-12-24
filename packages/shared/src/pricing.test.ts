import { describe, expect, it } from 'vitest';
import { canTransition, isOpen, lineKey, PricingError, priceLine, quote } from './pricing.js';

describe('priceLine', () => {
  it('suma el recargo de una opción', () => {
    const line = priceLine({ productId: 'canasta-personal', quantity: 2, selections: { guarnicion: ['yuca'], salsas: ['aji'] } });
    expect(line.unitPrice).toBe(700);
    expect(line.lineTotal).toBe(1400);
    expect(line.label).toBe('Yuca frita, Ají de la casa');
  });

  it('rechaza más salsas de las permitidas', () => {
    expect(() =>
      priceLine({ productId: 'canasta-personal', quantity: 1, selections: { guarnicion: ['papas'], salsas: ['aji', 'ajo'] } }),
    ).toThrow(PricingError);
  });

  it('rechaza un grupo obligatorio vacío', () => {
    expect(() => priceLine({ productId: 'combo-sanduche', quantity: 1, selections: {} })).toThrow(/bebida/i);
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
    expect(q).toMatchObject({ subtotal: 1250, deliveryFee: 150, total: 1400, meetsMinimum: true });
  });

  it('da envío gratis desde $30', () => {
    const q = quote([{ productId: 'canasta-oficina', quantity: 1, selections: { salsas: ['aji'] } }], 'valles');
    expect(q.deliveryFee).toBe(0);
    expect(q.total).toBe(3600);
  });

  it('rechaza una zona sin cobertura aunque el envío sea gratis', () => {
    expect(() => quote([{ productId: 'canasta-oficina', quantity: 1, selections: { salsas: ['aji'] } }], 'guayaquil')).toThrow(PricingError);
  });

  it('marca cuando no llega al mínimo', () => {
    expect(quote([{ productId: 'agua', quantity: 1, selections: {} }], 'norte').meetsMinimum).toBe(false);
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
    expect(isOpen(new Date('2026-12-24T17:00:00Z'))).toBe(true); // 12:00 en Quito
    expect(isOpen(new Date('2026-12-24T03:00:00Z'))).toBe(false); // 22:00 en Quito
  });
});
