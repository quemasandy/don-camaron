import { createContext, useContext, type ReactNode } from 'react';
import type { MenuResponse } from '@don-camaron/shared';
import { useApi } from '../lib/api-context';
import { useAsync } from '../lib/hooks';

interface MenuState {
  menu: MenuResponse | null;
  error: Error | null;
  loading: boolean;
}

const MenuContext = createContext<MenuState | null>(null);

/** Carga el menú una vez y lo comparte con todas las páginas. */
export function MenuProvider({ children }: { children: ReactNode }) {
  const api = useApi();
  const { data, error, loading } = useAsync(() => api.getMenu(), [api]);
  return <MenuContext.Provider value={{ menu: data, error, loading }}>{children}</MenuContext.Provider>;
}

export function useMenu(): MenuState {
  const ctx = useContext(MenuContext);
  if (!ctx) throw new Error('useMenu debe usarse dentro de <MenuProvider>.');
  return ctx;
}
