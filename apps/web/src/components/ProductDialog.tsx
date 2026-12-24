import { defaultSelections, formatMoney, MAX_QUANTITY, priceLine, type OptionGroup, type Product } from '@don-camaron/shared';
import { useEffect, useRef, useState } from 'react';
import { useCart } from '../state/cart';
import { Art } from './Art';
import { Stepper } from './Stepper';

function groupHint(g: OptionGroup) {
  return g.min === g.max ? `Elige ${g.min}` : `Elige de ${g.min} a ${g.max}`;
}

/** Ventana para elegir las opciones de un producto antes de agregarlo al carrito. */
export function ProductDialog({ product, onClose, onAdded }: { product: Product; onClose: () => void; onAdded: (name: string) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { dispatch } = useCart();
  const [selections, setSelections] = useState(() => defaultSelections(product));
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal?.();
    return () => dialog?.close?.();
  }, []);

  const toggle = (g: OptionGroup, id: string) => {
    setSelections((prev) => {
      const current = prev[g.id] ?? [];
      if (g.max === 1) return { ...prev, [g.id]: [id] };
      if (current.includes(id)) return { ...prev, [g.id]: current.filter((x) => x !== id) };
      if (current.length >= g.max) return prev;
      return { ...prev, [g.id]: [...current, id] };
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
    onAdded(product.name);
    onClose();
  };

  return (
    <dialog ref={ref} className="sheet" aria-labelledby="sheet-title" onCancel={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="sheet-body">
        <button type="button" className="sheet-close" onClick={onClose} aria-label="Cerrar">
          ×
        </button>
        <div className="sheet-art">
          <Art art={product.art} />
        </div>
        <h2 id="sheet-title">{product.name}</h2>
        <p className="muted">{product.description}</p>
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
                      type={g.max === 1 ? 'radio' : 'checkbox'}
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
        <div className="sheet-foot">
          <Stepper value={quantity} min={1} max={MAX_QUANTITY} onChange={setQuantity} label={`Cantidad de ${product.name}`} />
          <button type="button" className="btn btn-primary" disabled={!!problem} onClick={add}>
            {price != null ? `Agregar por ${formatMoney(price)}` : 'Agregar'}
          </button>
        </div>
        {problem && <p className="error-text">{problem}</p>}
      </div>
    </dialog>
  );
}
