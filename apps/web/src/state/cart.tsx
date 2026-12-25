import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { lineKey, PricingError, quote, type CartLineInput, type DeliveryType, type Quote } from '@don-camaron/shared';
import { useStoredState } from '../lib/hooks';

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

export interface CartQuote extends Quote {
  /** Si el cupón guardado no aplica a este carrito, el motivo; el total se calcula sin él. */
  couponError: string | null;
}

interface CartContextValue {
  lines: CartLine[];
  count: number;
  couponCode: string;
  setCouponCode: (code: string) => void;
  quote: (zoneId?: string, deliveryType?: DeliveryType) => CartQuote;
  dispatch: React.Dispatch<CartAction>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, dispatch] = useReducer(cartReducer, undefined, loadCart);
  const [coupon, setCoupon] = useStoredState<{ code: string }>('don-camaron:cupon', { code: '' });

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
      couponCode: coupon.code,
      setCouponCode: (code) => setCoupon({ code: code.trim().toUpperCase() }),
      quote: (zoneId, deliveryType) => {
        if (coupon.code && lines.length) {
          try {
            return { ...quote(lines, zoneId, { couponCode: coupon.code, deliveryType }), couponError: null };
          } catch (e) {
            if (!(e instanceof PricingError) || !/código/.test(e.message)) throw e;
            return { ...quote(lines, zoneId), couponError: e.message };
          }
        }
        return { ...quote(lines, zoneId), couponError: null };
      },
      dispatch,
    }),
    [lines, coupon, setCoupon],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart debe usarse dentro de <CartProvider>.');
  return ctx;
}
