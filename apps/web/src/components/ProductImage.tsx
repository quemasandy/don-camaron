import type { Product } from '@don-camaron/shared';
import { Picture } from './Picture';

/** Foto del producto si existe; si no, la ilustración. */
export function ProductImage({ product, title, eager }: { product: Product; title?: string; eager?: boolean }) {
  return <Picture image={product.image} art={product.art} alt={title} eager={eager} />;
}
