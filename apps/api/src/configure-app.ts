import { INestApplication, ValidationPipe } from '@nestjs/common';
import { PricingExceptionFilter } from './common/pricing-exception.filter.js';

/** Configuración común para la app real y para los tests e2e. */
export function configureApp(app: INestApplication): INestApplication {
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      // Borra cualquier campo que no esté declarado en el DTO y rechaza la petición si llegan campos extra.
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new PricingExceptionFilter());
  return app;
}
