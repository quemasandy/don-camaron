import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';
import type { Api } from './lib/api';
import { httpApi } from './lib/api';
import { DEMO_PIN, demoApi } from './lib/demo-api';

// Con API_URL y KITCHEN_PIN, el mismo recorrido corre contra el NestJS real (y su Postgres).
const realApi = process.env.API_URL ? httpApi(process.env.API_URL) : null;
const backends: Array<[string, () => Api, string]> = [
  ['API de demo en el navegador', demoApi, DEMO_PIN],
  ...(realApi ? [['API de NestJS', () => realApi, process.env.KITCHEN_PIN ?? ''] as [string, () => Api, string]] : []),
];

describe.each(backends)('Pedido de punta a punta con %s', (_name, makeApi, pin) => {
  it('agrega una canasta, la pide para la oficina y la cocina la avanza', async () => {
    const user = userEvent.setup();
    const api = makeApi();
    render(<App api={api} initialPath="/" />);

    // 1. Menú: abrir la Canasta Oficina y agregarla
    await user.click(await screen.findByRole('button', { name: 'Elegir Canasta Oficina' }));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByLabelText('Maracuyá picante'));
    await user.click(within(dialog).getByRole('button', { name: /Agregar por/ }));
    expect(await screen.findByRole('status')).toHaveTextContent('Agregaste Canasta Oficina');

    // 2. Carrito
    await user.click(screen.getByRole('link', { name: /Carrito, 1 productos/ }));
    expect(await screen.findByRole('heading', { name: 'Tu carrito' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Continuar con la entrega' }));

    // 3. Checkout a oficina
    await screen.findByRole('heading', { name: '¿A dónde te lo llevamos?' });
    await user.selectOptions(screen.getByLabelText('Zona'), 'norte');
    await user.type(screen.getByLabelText('Empresa o edificio'), 'Edificio Ejemplo');
    await user.type(screen.getByLabelText('Piso y oficina (opcional)'), 'Piso 8');
    await user.type(screen.getByLabelText('Dirección'), 'Av. Amazonas y Av. Naciones Unidas');
    await user.type(screen.getByLabelText('Referencia'), 'Torre de vidrio');
    await user.click(screen.getByLabelText('Pueden dejarlo en recepción'));
    await user.type(screen.getByLabelText('Tu nombre'), 'Ana Prueba');
    await user.type(screen.getByLabelText('Celular'), '0991234567');
    await user.click(screen.getByRole('button', { name: /Hacer pedido por/ }));

    // 4. Seguimiento
    expect(await screen.findByRole('heading', { name: /Gracias, Ana/ })).toBeInTheDocument();
    const code = screen.getByText(/^DC-/).textContent!;

    // 5. La cocina ve el pedido y lo pasa a "en cocina"
    const orders = await api.listKitchen(pin);
    expect(orders.find((o) => o.id === code)).toMatchObject({ company: 'Edificio Ejemplo', leaveAtReception: true, total: 3600 });
    const updated = await api.setStatus(pin, code, 'en_cocina');
    expect(updated.status).toBe('en_cocina');
  });
});

describe('Checkout', () => {
  it('marca los campos que faltan en el checkout', async () => {
    const user = userEvent.setup();
    localStorage.setItem('don-camaron:cart', JSON.stringify([{ key: 'x', productId: 'canasta-familiar', quantity: 1, selections: { salsas: ['aji'] } }]));
    render(<App api={demoApi()} initialPath="/checkout" />);
    await user.click(await screen.findByRole('button', { name: /Hacer pedido por/ }));
    expect(screen.getByText('Elige tu zona.')).toBeInTheDocument();
    expect(screen.getByText('Usa el formato 09XXXXXXXX.')).toBeInTheDocument();
  });
});
