import { createContext, useContext, type ReactNode } from 'react';
import type { Api } from './api';
import { httpApi } from './api';
import { demoApi } from './demo-api';

export function createApi(): Api {
  return import.meta.env.VITE_DEMO === 'true' ? demoApi() : httpApi(import.meta.env.VITE_API_URL ?? '/api');
}

const ApiContext = createContext<Api | null>(null);

export function ApiProvider({ api, children }: { api: Api; children: ReactNode }) {
  return <ApiContext.Provider value={api}>{children}</ApiContext.Provider>;
}

export function useApi(): Api {
  const api = useContext(ApiContext);
  if (!api) throw new Error('useApi debe usarse dentro de <ApiProvider>.');
  return api;
}
