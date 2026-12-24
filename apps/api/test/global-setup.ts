import { execSync } from 'node:child_process';

/** Aplica las migraciones a la base de datos de pruebas una sola vez antes de los e2e. */
export default function setup() {
  const url = process.env.DATABASE_URL_TEST ?? 'postgresql://doncamaron:doncamaron@localhost:5432/doncamaron_test';
  execSync('npx prisma migrate deploy', { stdio: 'inherit', env: { ...process.env, DATABASE_URL: url } });
}
