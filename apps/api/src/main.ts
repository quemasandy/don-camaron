import 'dotenv/config';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp } from './configure-app.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureApp(app);
  const config = app.get(ConfigService);
  app.enableCors({ origin: config.get<string>('WEB_ORIGIN') ?? 'http://localhost:5173' });
  const port = config.get<number>('PORT') ?? 3000;
  await app.listen(port);
  console.log(`Don Camarón API escuchando en http://localhost:${port}/api`);
}
await bootstrap();

