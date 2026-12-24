import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { lineKey, quote, type CartLineInput, type Quote } from '@don-camaron/shared';

export interface CartLine extends CartLineInput {
  key: string;
}

export type CartAction =
  | { type: 'add'; line: CartLineInput }
  | { type: 'setQuantity'; key: string; quantity: number }
  | { type: 'remove'; key: string }
  | { type: 'clear' };

const MAX = 20;

/** Un reducer es una función pura: recibe el estado y una acción, y devuelve el estado nuevo. */
export function cartReducer(lines: CartLine[], action: CartAction): CartLine[] {
  switch (action.type) {
    case 'add': {
      const key = lineKey(action.line);
      const existing = lines.find((l) => l.key === key);
      if (existing) {
        return lines.map((l) => (l.key === key ? { ...l, quantity: Math.min(MAX, l.quantity + action.line.quantity) } : l));
      }
      return [...lines, { ...action.line, key }];
    }
    case 'setQuantity':
      if (action.quantity <= 0) return lines.filter((l) => l.key !== action.key);
      return lines.map((l) => (l.key === action.key ? { ...l, quantity: Math.min(MAX, action.quantity) } : l));
    case 'remove':
      return lines.filter((l) => l.key !== action.key);
    case 'clear':
      return [];
  }
}

const STORAGE_KEY = 'don-camaron:cart';

function loadCart(): CartLine[] {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as CartLine[];
    // Si el menú cambió y un producto ya no existe, lo quitamos en lugar de romper la página.
    return saved.filter((l) => {
      try {
        quote([l]);
        return true;
      } catch {
        return false;
      }
    });
  } catch {
    return [];
  }
}

interface CartContextValue {
  lines: CartLine[];
  count: number;
  quote: (zoneId?: string) => Quote;
  dispatch: React.Dispatch<CartAction>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, dispatch] = useReducer(cartReducer, undefined, loadCart);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // sin almacenamiento, el carrito vive mientras la pestaña esté abierta
    }
  }, [lines]);

  // useMemo evita recalcular el valor del contexto (y re-renderizar a todos) si las líneas no cambiaron.
  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      count: lines.reduce((n, l) => n + l.quantity, 0),
      quote: (zoneId) => quote(lines, zoneId),
      dispatch,
    }),
    [lines],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart debe usarse dentro de <CartProvider>.');
  return ctx;
}
