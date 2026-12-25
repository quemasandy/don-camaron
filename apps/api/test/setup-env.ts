// Se carga antes de cada archivo e2e: apunta la app a la base de datos de pruebas.
process.env.DATABASE_URL =
  process.env.DATABASE_URL_TEST ?? 'postgresql://doncamaron:doncamaron@localhost:5432/doncamaron_test';
process.env.KITCHEN_PIN = 'pin-de-pruebas';
