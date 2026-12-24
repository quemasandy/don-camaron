import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { DeliveryType } from '@don-camaron/shared';
import { useStoredState } from '../lib/hooks';

interface DeliveryPrefs {
  type: DeliveryType;
  zoneId: string;
}

interface DeliveryContextValue extends DeliveryPrefs {
  setType: (t: DeliveryType) => void;
  setZone: (zoneId: string) => void;
}

const DeliveryContext = createContext<DeliveryContextValue | null>(null);

/** A dónde va el pedido (oficina o casa) y la zona. Se elige arriba y se usa en el checkout. */
export function DeliveryProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useStoredState<DeliveryPrefs>('don-camaron:entrega', { type: 'oficina', zoneId: '' });
  const value = useMemo<DeliveryContextValue>(
    () => ({
      ...prefs,
      setType: (type) => setPrefs((p) => ({ ...p, type })),
      setZone: (zoneId) => setPrefs((p) => ({ ...p, zoneId })),
    }),
    [prefs, setPrefs],
  );
  return <DeliveryContext.Provider value={value}>{children}</DeliveryContext.Provider>;
}

export function useDelivery(): DeliveryContextValue {
  const ctx = useContext(DeliveryContext);
  if (!ctx) throw new Error('useDelivery debe usarse dentro de <DeliveryProvider>.');
  return ctx;
}
