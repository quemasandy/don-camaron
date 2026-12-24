import { randomInt } from 'node:crypto';

// Sin 0/O ni 1/I/L para que el código se pueda dictar por teléfono sin confusiones.
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

/** Código público del pedido, por ejemplo DC-7K3Q9M2A. Es difícil de adivinar (31^8 combinaciones). */
export function newOrderCode(): string {
  let code = '';
  for (let i = 0; i < 8; i++) code += ALPHABET[randomInt(ALPHABET.length)];
  return `DC-${code}`;
}
