import { BrowserRouter, MemoryRouter, Route, Routes } from 'react-router';
import { Layout } from './components/Layout';
import type { Api } from './lib/api';
import { ApiProvider } from './lib/api-context';
import { MenuProvider } from './state/menu';
import { CartProvider } from './state/cart';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { KitchenPage } from './pages/KitchenPage';
import { MenuPage } from './pages/MenuPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { OrderPage } from './pages/OrderPage';
import { TrackLookupPage } from './pages/TrackLookupPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<MenuPage />} />
        <Route path="carrito" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="pedido" element={<TrackLookupPage />} />
        <Route path="pedido/:id" element={<OrderPage />} />
        <Route path="cocina" element={<KitchenPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

/**
 * En la demo usamos MemoryRouter porque la vista previa se abre dentro de un marco
 * donde la barra de direcciones no cambia. En producción, BrowserRouter da URLs reales.
 */
export function App({ api, initialPath }: { api: Api; initialPath?: string }) {
  const Router = api.demo || initialPath ? MemoryRouter : BrowserRouter;
  const routerProps = api.demo || initialPath ? { initialEntries: [initialPath ?? '/'] } : {};
  return (
    <ApiProvider api={api}>
      <MenuProvider>
        <CartProvider>
          <Router {...routerProps}>
            <AppRoutes />
          </Router>
        </CartProvider>
      </MenuProvider>
    </ApiProvider>
  );
}
