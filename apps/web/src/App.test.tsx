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

    // 1. Menú: abrir la Canasta Oficina en su página y agregarla
    await user.click(await screen.findByRole('link', { name: 'Elegir Canasta Oficina' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Canasta Oficina' })).toBeInTheDocument();
    await user.click(screen.getByLabelText('Patacón'));
    await user.click(screen.getByLabelText('Maracuyá picante'));
    await user.click(screen.getByRole('button', { name: /Agregar por/ }));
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
    const placed = orders.find((o) => o.id === code)!;
    expect(placed).toMatchObject({ company: 'Edificio Ejemplo', leaveAtReception: true, total: 3600 });
    expect(placed.items[0].label).toContain('Patacón');
    const updated = await api.setStatus(pin, code, 'en_cocina');
    expect(updated.status).toBe('en_cocina');
  });
});

describe('Cupones, búsqueda y cono', () => {
  it('aplica el cupón de oficina en el checkout', async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      'don-camaron:cart',
      JSON.stringify([{ key: 'x', productId: 'canasta-oficina', quantity: 1, selections: { guarnicion: ['papas'], salsas: ['aji'] } }]),
    );
    render(<App api={demoApi()} initialPath="/promos" />);
    await user.type(await screen.findByLabelText('¿Tienes un código?'), 'oficina10');
    await user.click(screen.getByRole('button', { name: 'Aplicar' }));
    expect(await screen.findByText(/10 % menos para la oficina/, { selector: '.ok-text' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: /Carrito, 1 productos/ }));
    expect((await screen.findAllByText('Cupón OFICINA10')).length).toBeGreaterThan(0);
    expect(screen.getByText(/−\$3,60/)).toBeInTheDocument();
  });

  it('busca en el menú desde la cabecera', async () => {
    const user = userEvent.setup();
    render(<App api={demoApi()} initialPath="/" />);
    await user.type(await screen.findByRole('searchbox', { name: 'Buscar en el menú' }), 'cono{Enter}');
    expect(await screen.findByRole('heading', { name: /Resultados para/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Elegir Cono Playero' })).toBeInTheDocument();
  });

  it('el cono deja elegir papas, patacón o papas de patacón, sin chifles', async () => {
    render(<App api={demoApi()} initialPath="/producto/cono-playero" />);
    const group = await screen.findByRole('group', { name: /Elige tu acompañante/ });
    const labels = Array.from(group.querySelectorAll('label')).map((l) => l.textContent);
    expect(labels.map((l) => l?.replace(/\+.*$/, ''))).toEqual(['Papas fritas', 'Patacón', 'Papas de patacón']);
    expect(screen.queryByText(/chifle/i)).not.toBeInTheDocument();
  });
});

describe('Checkout', () => {
  it('marca los campos que faltan en el checkout', async () => {
    const user = userEvent.setup();
    localStorage.setItem('don-camaron:cart', JSON.stringify([{ key: 'x', productId: 'canasta-familiar', quantity: 1, selections: { guarnicion: ['papas'], salsas: ['aji'] } }]));
    render(<App api={demoApi()} initialPath="/checkout" />);
    await user.click(await screen.findByRole('button', { name: /Hacer pedido por/ }));
    expect(screen.getByText('Elige tu zona.')).toBeInTheDocument();
    expect(screen.getByText('Usa el formato 09XXXXXXXX.')).toBeInTheDocument();
  });
});
