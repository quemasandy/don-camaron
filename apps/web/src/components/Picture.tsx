import { useState } from 'react';
import type { Product } from '@don-camaron/shared';
import { Art } from './Art';

/**
 * Foto con plan B: si la imagen no existe o no carga, muestra la ilustración.
 * Así puedes borrar o renombrar una foto sin romper la tienda.
 */
export function Picture({ image, art, alt = '', eager = false }: { image?: string; art: Product['art']; alt?: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (image && !failed) {
    return (
      <img
        className="photo"
        src={`${import.meta.env.BASE_URL}${image}`}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onError={() => setFailed(true)}
      />
    );
  }
  return <Art art={art} title={alt || undefined} />;
}
