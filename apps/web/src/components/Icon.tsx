// Íconos de línea propios, del mismo grosor, para la barra inferior y los botones.
const PATHS = {
  inicio: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z',
  promos: 'M4 4h7l9 9-7 7-9-9zM8 8h.01',
  carrito: 'M3 9h18l-2 11H5L3 9Zm5 0 4-6 4 6',
  pedido: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  buscar: 'M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14Zm5-2 5 5',
  ubicacion: 'M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12Zm0-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  atras: 'M15 5 8 12l7 7',
  oficina: 'M4 21V5l8-2v18M12 9h8v12M7 8h2M7 12h2M7 16h2M15 13h2M15 17h2',
  casa: 'M4 11 12 4l8 7M6 10v10h12V10M10 20v-5h4v5',
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" className="icon">
      <path d={PATHS[name]} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
