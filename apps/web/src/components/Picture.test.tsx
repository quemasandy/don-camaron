import { fireEvent, render, screen } from '@testing-library/react';
import { Picture } from './Picture';

describe('Picture', () => {
  it('muestra la foto y, si no carga, la ilustración', () => {
    render(<Picture image="fotos/no-existe.webp" art={{ kind: 'canasta', shrimp: 4 }} alt="Canasta" />);
    const img = screen.getByRole('img', { name: 'Canasta' });
    expect(img.tagName).toBe('IMG');
    fireEvent.error(img);
    expect(screen.queryByRole('img', { name: 'Canasta' })?.tagName).not.toBe('IMG');
  });
});
