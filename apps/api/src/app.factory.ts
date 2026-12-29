import 'reflect-metadata';
import { randomUUID } from 'node:crypto';
import type { IncomingMessage } from 'node:http';
import cors from '@fastify/cors';
import { VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { ApiResponseInterceptor } from './common/api-response.interceptor.js';
import { HttpExceptionFilter } from './common/http-exception.filter.js';
import { StructuredLoggerService } from './common/structured-logger.service.js';
import { getApiEnv } from './config/env.js';

export async function createNestApp(): Promise<NestFastifyApplication> {
  const env = getApiEnv();
  const logger = new StructuredLoggerService();

  const adapter = new FastifyAdapter({
    logger: false,
    genReqId: (req: IncomingMessage) => {
      const incoming = req.headers['x-request-id'];
      return typeof incoming === 'string' && incoming.trim().length > 0
        ? incoming.trim()
        : randomUUID();
    },
  });

  const fastifyInstance = adapter.getInstance();
  fastifyInstance.addHook('onRequest', async (request, reply) => {
    request.headers['x-request-id'] = request.id;
    reply.header('x-request-id', request.id);
  });

  fastifyInstance.addHook('onResponse', async (request, reply) => {
    logger.logHttpRequest({
      requestId: request.id,
      method: request.method,
      path: request.url,
      statusCode: reply.statusCode,
      durationMs: Math.round(reply.elapsedTime),
    });
  });

  const app = await NestFactory.create<NestFastifyApplication>(AppModule, adapter, {
    logger,
  });

  await app.register(cors, {
    origin: env.CORS_ORIGIN.split(',')
      .map((item) => item.trim())
      .filter(Boolean)
      .map((item) => (item.startsWith('http://') || item.startsWith('https://') ? item : `https://${item}`)),
    credentials: false,
  });

  app.setGlobalPrefix('api');
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  app.useGlobalInterceptors(new ApiResponseInterceptor());
  app.useGlobalFilters(new HttpExceptionFilter(logger));

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Safarnama API')
    .setDescription(
      'India Tourism Discovery, Planning & Immersive Exploration API (Information & Planning Only)',
    )
    .setVersion('1.0.0')
    .addBearerAuth()
    .addTag('Health')
    .addTag('Geography')
    .addTag('Destinations')
    .addTag('Attractions')
    .addTag('Maps')
    .addTag('Trips')
    .addTag('Assistant')
    .addTag('Virtual & AR')
    .addTag('CMS')
    .build();

  if (env.NODE_ENV !== 'production') {
    const openApiDoc = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, openApiDoc);
  }

  return app;
}
