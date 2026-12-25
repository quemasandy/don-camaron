/** Falla al arrancar si falta una variable de entorno importante, en vez de fallar en medio de un pedido. */
export function validateEnv(env: Record<string, unknown>) {
  const missing = ['DATABASE_URL', 'KITCHEN_PIN'].filter((k) => !env[k]);
  if (missing.length) {
    throw new Error(`Faltan variables de entorno: ${missing.join(', ')}. Copia apps/api/.env.example a apps/api/.env.`);
  }
  const pin = String(env.KITCHEN_PIN);
  if (pin.length < 6) {
    throw new Error('KITCHEN_PIN debe tener al menos 6 caracteres.');
  }
  return { ...env, PORT: env.PORT ? Number(env.PORT) : 3000 };
}
