import { Link } from 'react-router';
import { Picture } from '../components/Picture';

export function QualityPage() {
  return (
    <article className="wrap page narrow prose">
      <h1 className="page-title">Camarón de nuestra costa</h1>
      <div className="prose-art">
        <Picture image="fotos/canasta-familiar.webp" art={{ kind: 'canasta', shrimp: 9 }} />
      </div>
      <p className="lead-dark">
        Ecuador es uno de los mayores exportadores de camarón del mundo: en 2025 vendió al exterior unos 7.470 millones de dólares, más que en petróleo. Nosotros
        lo servimos aquí, en Quito, recién brosterizado.
      </p>
      <h2>Cómo lo preparamos</h2>
      <ul>
        <li>Lo apanamos al momento de tu pedido, no antes.</li>
        <li>Lo freímos a presión, como el pollo brosterizado: queda crocante por fuera y jugoso por dentro.</li>
        <li>Las salsas las hacemos en nuestra cocina: tártara, ají, maracuyá picante y ajo con limón.</li>
      </ul>
      <h2>De dónde viene</h2>
      <p>Aquí van tus proveedores, la provincia de origen y las certificaciones que tengan.</p>
      <p className="muted small">
        Texto de ejemplo: ajusta “Cómo lo preparamos” y “De dónde viene” con tus procesos y proveedores reales antes de publicar. El dato de exportaciones viene
        de la Cámara Nacional de Acuacultura, citado por SeafoodSource (enero de 2026).
      </p>
      <Link to="/" className="btn btn-primary">
        Pedir ahora
      </Link>
    </article>
  );
}
