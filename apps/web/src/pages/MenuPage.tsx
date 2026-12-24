import { formatMoney, RULES, type Product } from '@don-camaron/shared';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Art } from '../components/Art';
import { ProductDialog } from '../components/ProductDialog';
import { useCart } from '../state/cart';
import { useMenu } from '../state/menu';

function ProductTile({ product, onPick }: { product: Product; onPick: (p: Product) => void }) {
  const office = product.tag === 'Para la oficina';
  return (
    <article className={office ? 'tile tile-office' : 'tile'}>
      <button type="button" className="tile-art" onClick={() => onPick(product)} aria-label={`Elegir ${product.name}`}>
        <Art art={product.art} />
        {product.tag && <span className="tag">{product.tag}</span>}
      </button>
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
        <button type="button" className="btn btn-small" onClick={() => onPick(product)}>
          Agregar
        </button>
      </div>
    </article>
  );
}

export function MenuPage() {
  const { menu, error, loading } = useMenu();
  const { count } = useCart();
  const [picked, setPicked] = useState<Product | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-text">
            <h1>Camarón crocante en canasta, directo a tu oficina</h1>
            <p className="lead">
              Brosterizado al momento en nuestra cocina de Quito. Lo pides aquí y llega a tu escritorio o a tu casa en unos {RULES.prepMinutes} minutos.
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#canastas">
                Ver canastas
              </a>
              <a className="btn btn-ghost" href="#para-la-oficina">
                Pedir para la oficina
              </a>
            </div>
            <ul className="hero-facts">
              <li>Envío gratis desde {formatMoney(RULES.freeDeliveryFrom)}</li>
              <li>Pago en efectivo al recibir</li>
              <li>Solo pedidos en línea</li>
            </ul>
          </div>
          <div className="hero-art">
            <Art art={{ kind: 'canasta', shrimp: 12 }} title="Canasta de camarones brosterizados" />
          </div>
        </div>
      </section>

      <nav className="cats" aria-label="Categorías del menú">
        <div className="wrap cats-row">
          {(menu?.categories ?? []).map((c) => (
            <a key={c.id} href={`#${c.id}`}>
              {c.name}
            </a>
          ))}
        </div>
      </nav>

      <div className="wrap menu">
        {loading && !menu && <p className="muted">Cargando el menú…</p>}
        {error && !menu && (
          <p className="error-text" role="alert">
            No pudimos cargar el menú. {error.message}
          </p>
        )}
        {menu?.categories.map((c) => (
          <section key={c.id} id={c.id} className="cat">
            <header className="cat-head">
              <h2>{c.name}</h2>
              <p>{c.blurb}</p>
            </header>
            <div className={c.id === 'canastas' || c.id === 'combos' ? 'grid grid-big' : 'grid'}>
              {menu.products
                .filter((p) => p.categoryId === c.id)
                .map((p) => (
                  <ProductTile key={p.id} product={p} onPick={setPicked} />
                ))}
            </div>
          </section>
        ))}
      </div>

      <section id="para-la-oficina" className="office">
        <div className="wrap office-grid">
          <div>
            <h2>Para la reunión, el cumpleaños o el viernes de la oficina</h2>
            <p>
              La Canasta Oficina alcanza para seis y el Combo Ejecutivo trae cuatro almuerzos en una caja. Dinos la empresa, el piso y si lo dejamos en
              recepción: el repartidor llega con platos y servilletas.
            </p>
          </div>
          <ol className="steps">
            <li>Arma tu pedido y elige “Oficina” al pagar.</li>
            <li>Escribe empresa, piso y una referencia del edificio.</li>
            <li>Sigue el pedido en vivo con tu código.</li>
          </ol>
        </div>
      </section>

      {picked && <ProductDialog product={picked} onClose={() => setPicked(null)} onAdded={(name) => setToast(name)} />}

      {toast && (
        <div className="toast" role="status">
          <span>Agregaste {toast}.</span>
          <Link to="/carrito">Ver carrito ({count})</Link>
        </div>
      )}
    </>
  );
}
