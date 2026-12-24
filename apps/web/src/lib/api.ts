import type { CreateOrderInput, KitchenOrder, MenuResponse, OrderStatus, OrderTracking } from '@don-camaron/shared';

/** Todo lo que la web necesita del servidor. Hay dos implementaciones: HTTP real y demo en el navegador. */
export interface Api {
  readonly demo: boolean;
  getMenu(): Promise<MenuResponse>;
  createOrder(input: CreateOrderInput): Promise<OrderTracking>;
  getOrder(id: string): Promise<OrderTracking>;
  listKitchen(pin: string): Promise<KitchenOrder[]>;
  setStatus(pin: string, id: string, status: OrderStatus): Promise<KitchenOrder>;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly messages: string[],
  ) {
    super(messages.join(' '));
    this.name = 'ApiError';
  }
}

/** Nest antepone "customer." o "delivery." a los mensajes de objetos anidados; aquí los limpiamos. */
const clean = (m: string) => m.replace(/^(customer|delivery|payment|items\.\d+)\./, '');

export function httpApi(baseUrl: string): Api {
  async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
    let res: Response;
    try {
      res = await fetch(`${baseUrl}${path}`, {
        ...init,
        headers: { 'content-type': 'application/json', ...init.headers },
      });
    } catch {
      throw new ApiError(0, ['No pudimos conectarnos. Revisa tu internet e inténtalo otra vez.']);
    }
    const body = await res.json().catch(() => null);
    if (!res.ok) {
      const raw = body?.message ?? `Error ${res.status}`;
      throw new ApiError(res.status, (Array.isArray(raw) ? raw : [raw]).map(clean));
    }
    return body as T;
  }

  return {
    demo: false,
    getMenu: () => call('/menu'),
    createOrder: (input) => call('/orders', { method: 'POST', body: JSON.stringify(input) }),
    getOrder: (id) => call(`/orders/${encodeURIComponent(id)}`),
    listKitchen: (pin) => call('/kitchen/orders', { headers: { 'x-kitchen-pin': pin } }),
    setStatus: (pin, id, status) =>
      call(`/kitchen/orders/${encodeURIComponent(id)}/status`, {
        method: 'PATCH',
        headers: { 'x-kitchen-pin': pin },
        body: JSON.stringify({ status }),
      }),
  };
}
