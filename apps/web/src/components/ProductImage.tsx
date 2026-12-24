import type { Product } from '@don-camaron/shared';
import { Art } from './Art';

/** Foto del producto si existe; si no, la ilustración. */
export function ProductImage({ product, title }: { product: Product; title?: string }) {
  if (product.image) {
    return <img className="photo" src={`${import.meta.env.BASE_URL}${product.image}`} alt={title ?? ''} loading="lazy" />;
  }
  return <Art art={product.art} title={title} />;
}
