import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { PromoCarousel, type Promo } from './PromoCarousel';

const promos: Promo[] = ['a', 'b', 'c'].map((id) => ({
  id,
  kicker: id,
  title: `Promo ${id}`,
  note: '',
  cta: 'Ver',
  to: '/',
  art: { kind: 'salsa' },
  tone: 'aji',
}));

describe('PromoCarousel', () => {
  it('marca como activa la diapositiva más cercana al inicio, aunque el carril tenga padding', () => {
    const { container } = render(
      <MemoryRouter>
        <PromoCarousel promos={promos} />
      </MemoryRouter>,
    );
    const track = container.querySelector('.promo-track') as HTMLElement;
    track.style.paddingLeft = '200px';
    track.getBoundingClientRect = () => ({ left: 0 }) as DOMRect;
    // Diapositivas de 860 px desde el padding: la tercera está en el inicio después de desplazarse.
    Array.from(track.children).forEach((child, i) => {
      (child as HTMLElement).getBoundingClientRect = () => ({ left: 200 + (i - 2) * 872 }) as DOMRect;
    });
    fireEvent.scroll(track);
    expect(screen.getByRole('tab', { name: 'Promo c' })).toHaveAttribute('aria-selected', 'true');
  });
});
