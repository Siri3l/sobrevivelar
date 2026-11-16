import 'dotenv/config';
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { json, type NextFunction, type Request, type Response } from 'express';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { rawBody: true });
  app.enableCors();
  const recordingJson = json({ limit: '1400kb' });
  // Keep Nest's default JSON parser registered for other routes and Stripe's raw body.
  app.use('/api/search/transcribe/recording', (req: Request, res: Response, next: NextFunction) => recordingJson(req, res, next));
  await app.listen(Number(process.env.PORT ?? 3000));
}
bootstrap();
