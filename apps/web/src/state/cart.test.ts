import { cartReducer, type CartLine } from './cart';

const duo = { productId: 'canasta-duo', quantity: 1, selections: { guarnicion: ['papas'], salsas: ['aji', 'tartara'] } };

describe('cartReducer', () => {
  it('junta el mismo producto con las mismas opciones', () => {
    let s: CartLine[] = [];
    s = cartReducer(s, { type: 'add', line: duo });
    s = cartReducer(s, { type: 'add', line: { ...duo, selections: { salsas: ['tartara', 'aji'], guarnicion: ['papas'] } } });
    expect(s).toHaveLength(1);
    expect(s[0].quantity).toBe(2);
  });

  it('separa el mismo producto con otras opciones', () => {
    let s = cartReducer([], { type: 'add', line: duo });
    s = cartReducer(s, { type: 'add', line: { ...duo, selections: { guarnicion: ['papas-patacon'], salsas: ['aji'] } } });
    expect(s).toHaveLength(2);
  });

  it('quita la línea cuando la cantidad llega a cero y no pasa de 20', () => {
    let s = cartReducer([], { type: 'add', line: duo });
    s = cartReducer(s, { type: 'setQuantity', key: s[0].key, quantity: 50 });
    expect(s[0].quantity).toBe(20);
    s = cartReducer(s, { type: 'setQuantity', key: s[0].key, quantity: 0 });
    expect(s).toEqual([]);
  });
});
