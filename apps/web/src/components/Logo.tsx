import { ShrimpMark } from './Marks';

/** Logo de la cabecera: el camarón geométrico en dorado y el nombre en letra condensada. */
export function Logo({ small }: { small?: boolean }) {
  return (
    <span className={small ? 'logo logo-small' : 'logo'}>
      <ShrimpMark className="logo-mark" color="#F5B331" />
      <span className="logo-word">Don Camarón</span>
    </span>
  );
}
