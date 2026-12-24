import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <div className="wrap page narrow empty">
      <h1>Esta página no existe</h1>
      <p>Puede que el enlace esté mal escrito.</p>
      <Link className="btn btn-primary" to="/">
        Ir al menú
      </Link>
    </div>
  );
}
