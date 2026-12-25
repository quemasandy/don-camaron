import { formatMoney, type Product } from '@don-camaron/shared';
import { Link } from 'react-router';
import { ProductImage } from './ProductImage';

export function ProductTile({ product }: { product: Product }) {
  return (
    <article className="tile">
      <Link to={`/producto/${product.id}`} className="tile-link" aria-label={`Elegir ${product.name}`}>
        <div className="tile-art">
          <ProductImage product={product} />
          {product.tag && <span className="tag">{product.tag}</span>}
        </div>
        <div className="tile-text">
          <h3>{product.name}</h3>
          <p>{product.description}</p>
          {(product.pieces || product.serves) && (
            <p className="facts">
              {product.pieces && <span>{product.pieces} camarones</span>}
              {product.serves && <span>{product.serves}</span>}
            </p>
          )}
        </div>
        <div className="tile-buy">
          <span className="price">{formatMoney(product.price)}</span>
          <span className="tile-add" aria-hidden="true">
            +
          </span>
        </div>
      </Link>
    </article>
  );
}
