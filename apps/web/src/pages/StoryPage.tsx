import { Link } from 'react-router';
import { HatMark } from '../components/Marks';

export function StoryPage() {
  return (
    <article className="wrap page narrow prose">
      <h1 className="page-title">Nuestra historia</h1>
      <div className="prose-art mascot-art">
        <HatMark color="#D42A1F" band="#FFF8F1" title="Don Camarón con su sombrero de paja toquilla" />
      </div>
      <p className="lead-dark">
        Don Camarón nació de una idea simple: el camarón de la costa ecuatoriana merece llegar a Quito tan crocante como el pollo de los domingos.
      </p>
      <p>
        En la costa el camarón se come apanado, en encocado o en ceviche. En la sierra lo extrañábamos en la semana, en la oficina, sin tener que salir.
        Así que armamos una cocina que solo hace eso: camarón brosterizado en canasta y en cono, con salsas de la casa, y lo llevamos a donde estés.
      </p>
      <p>
        Por eso nuestro camarón lleva sombrero de paja toquilla, el mismo tejido que se hace a mano en Montecristi y Jipijapa.
      </p>
      <p className="muted small">Texto de ejemplo: cuéntala con tus palabras, cómo empezó y quiénes están detrás.</p>
      <Link to="/" className="btn btn-primary">
        Ver el menú
      </Link>
    </article>
  );
}
