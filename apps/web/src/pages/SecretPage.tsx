import { formatMoney, HOUSE_STYLES } from '@don-camaron/shared';
import { Link } from 'react-router';
import { Picture } from '../components/Picture';

const TINTS: Record<string, string> = {
  'banado-aji': '#D42A1F',
  ajillo: '#F1EBD3',
  'maracuya-glaseado': '#F5B331',
  'doble-crocante': '#E9A13A',
};

/** El menú no tan secreto: estilos que se piden en cualquier canasta o combo almuerzo. */
export function SecretPage() {
  return (
    <div className="wrap page">
      <h1 className="page-title">Salsas de la casa</h1>
      <p className="lead-dark">
        No están en las fotos del menú, pero los que ya nos conocen los piden. Elige uno y lo agregamos a tu canasta.
      </p>
      <div className="styles">
        {HOUSE_STYLES.map((s) => (
          <article key={s.id} className="style-card">
            <div className="style-art">
              <Picture image={`fotos/estilo-${s.id}.webp`} art={{ kind: 'salsa', tint: TINTS[s.id] }} />
            </div>
            <div>
              <h2>{s.name}</h2>
              <p>{s.blurb}</p>
              <p className="muted">{s.priceDelta ? `+${formatMoney(s.priceDelta)} por canasta` : 'Sin costo extra'}</p>
              <Link className="btn btn-small btn-primary" to={`/producto/canasta-duo?estilo=${s.id}`}>
                Pedir una Dúo así
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
