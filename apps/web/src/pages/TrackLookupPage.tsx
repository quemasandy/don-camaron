import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { lastOrder } from '../lib/last-order';

export function TrackLookupPage() {
  const navigate = useNavigate();
  const [code, setCode] = useState(() => lastOrder() ?? '');

  const go = (e: FormEvent) => {
    e.preventDefault();
    const clean = code.trim().toUpperCase();
    if (clean) navigate(`/pedido/${clean.startsWith('DC-') ? clean : `DC-${clean}`}`);
  };

  return (
    <form className="wrap page narrow" onSubmit={go}>
      <h1>Sigue tu pedido</h1>
      <p className="lead-dark">Escribe el código que te dimos al hacer el pedido.</p>
      <div className="field">
        <label htmlFor="code">Código del pedido</label>
        <input id="code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="DC-XXXXXXXX" autoCapitalize="characters" />
      </div>
      <button type="submit" className="btn btn-primary">
        Ver mi pedido
      </button>
    </form>
  );
}
