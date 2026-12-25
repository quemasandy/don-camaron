import { defaultSelections, formatMoney, MAX_QUANTITY, priceLine, type OptionGroup } from '@don-camaron/shared';
import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { ProductImage } from '../components/ProductImage';
import { Icon } from '../components/Icon';
import { Stepper } from '../components/Stepper';
import { useCart } from '../state/cart';
import { useMenu } from '../state/menu';

function groupHint(g: OptionGroup) {
  if (g.min === 0) return 'Opcional';
  return g.min === g.max ? `Elige ${g.min}` : `Elige de ${g.min} a ${g.max}`;
}

/** Página de producto: foto grande, opciones y la barra fija con cantidad y "Agregar $X". */
export function ProductPage() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const { menu, loading } = useMenu();
  const product = menu?.products.find((p) => p.id === id);
  if (loading && !menu) return <p className="wrap page muted">Cargando…</p>;
  if (!product) {
    return (
      <div className="wrap page narrow empty">
        <h1 className="page-title">No encontramos ese producto</h1>
        <Link className="btn btn-primary" to="/">
          Ver el menú
        </Link>
      </div>
    );
  }
  return <ProductDetail key={product.id} productId={product.id} preset={params.get('estilo')} />;
}

function ProductDetail({ productId, preset }: { productId: string; preset: string | null }) {
  const { menu } = useMenu();
  const product = menu!.products.find((p) => p.id === productId)!;
  const category = menu!.categories.find((c) => c.id === product.categoryId);
  const { dispatch } = useCart();
  const navigate = useNavigate();
  const [selections, setSelections] = useState(() => {
    const base = defaultSelections(product);
    const style = product.optionGroups?.find((g) => g.id === 'estilo');
    if (preset && style?.choices.some((c) => c.id === preset)) base.estilo = [preset];
    return base;
  });
  const [quantity, setQuantity] = useState(1);

  const toggle = (g: OptionGroup, choiceId: string) => {
    setSelections((prev) => {
      const current = prev[g.id] ?? [];
      if (g.max === 1) return { ...prev, [g.id]: current.includes(choiceId) && g.min === 0 ? [] : [choiceId] };
      if (current.includes(choiceId)) return { ...prev, [g.id]: current.filter((x) => x !== choiceId) };
      if (current.length >= g.max) return prev;
      return { ...prev, [g.id]: [...current, choiceId] };
    });
  };

  let price: number | null = null;
  let problem: string | null = null;
  try {
    price = priceLine({ productId: product.id, quantity, selections }).lineTotal;
  } catch (e) {
    problem = (e as Error).message;
  }

  const add = () => {
    if (problem) return;
    dispatch({ type: 'add', line: { productId: product.id, quantity, selections } });
    navigate('/', { state: { added: product.name } });
  };

  return (
    <div className="product">
      <div className="wrap product-top">
        <nav className="crumbs" aria-label="Ruta">
          <Link to="/">Menú</Link>
          <span aria-hidden="true">›</span>
          <span>{category?.name}</span>
        </nav>
        <button type="button" className="back" onClick={() => navigate(-1)}>
          <Icon name="atras" size={20} /> Atrás
        </button>
      </div>
      <div className="wrap product-grid">
        <div className="product-art">
          <ProductImage product={product} title={product.name} />
          {product.tag && <span className="tag">{product.tag}</span>}
        </div>
        <div className="product-info">
          <h1 className="page-title">{product.name}</h1>
          <p className="product-price">{formatMoney(product.price)}</p>
          <p className="lead-dark">{product.description}</p>
          {(product.pieces || product.serves) && (
            <p className="facts">
              {product.pieces && <span>{product.pieces} camarones</span>}
              {product.serves && <span>{product.serves}</span>}
            </p>
          )}
          {(product.optionGroups ?? []).map((g) => {
            const chosen = selections[g.id] ?? [];
            return (
              <fieldset key={g.id} className="options">
                <legend>
                  {g.name} <span className="hint">{groupHint(g)}</span>
                </legend>
                {g.choices.map((c) => {
                  const checked = chosen.includes(c.id);
                  const disabled = !checked && g.max > 1 && chosen.length >= g.max;
                  return (
                    <label key={c.id} className={disabled ? 'option is-disabled' : 'option'}>
                      <input
                        type={g.max === 1 && g.min > 0 ? 'radio' : 'checkbox'}
                        name={`${product.id}-${g.id}`}
                        checked={checked}
                        disabled={disabled}
                        onChange={() => toggle(g, c.id)}
                      />
                      <span>{c.name}</span>
                      {c.priceDelta > 0 && <span className="delta">+{formatMoney(c.priceDelta)}</span>}
                    </label>
                  );
                })}
              </fieldset>
            );
          })}
          {problem && <p className="error-text">{problem}</p>}
        </div>
      </div>
      <div className="buybar">
        <div className="wrap buybar-row">
          <Stepper value={quantity} min={1} max={MAX_QUANTITY} onChange={setQuantity} label={`Cantidad de ${product.name}`} />
          <button type="button" className="btn btn-primary btn-grow" disabled={!!problem} onClick={add}>
            {price != null ? `Agregar por ${formatMoney(price)}` : 'Agregar'}
          </button>
        </div>
      </div>
    </div>
  );
}
