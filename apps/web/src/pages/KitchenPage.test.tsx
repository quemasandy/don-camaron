import { render, screen } from '@testing-library/react';
import { App } from '../App';
import { ApiError } from '../lib/api';
import { demoApi } from '../lib/demo-api';

describe('Panel de cocina', () => {
  it('avisa cuando no puede cargar los pedidos en lugar de mostrar columnas vacías', async () => {
    sessionStorage.setItem('don-camaron:kitchen-pin', 'cualquier-pin');
    const api = { ...demoApi(), listKitchen: () => Promise.reject(new ApiError(0, ['No pudimos conectarnos.'])) };
    render(<App api={api} initialPath="/cocina" />);
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos cargar los pedidos');
    expect(screen.queryByText('Nada por aquí.')).not.toBeInTheDocument();
  });
});
