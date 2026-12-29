import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Inject,
} from '@nestjs/common';
import type { ApiErrorResponse } from '@safarnama/shared-types';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { StructuredLoggerService } from './structured-logger.service.js';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(
    @Inject(StructuredLoggerService)
    private readonly logger: StructuredLoggerService,
  ) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const reply = ctx.getResponse<FastifyReply>();
    const request = ctx.getRequest<FastifyRequest>();

    const requestId =
      (request.headers['x-request-id'] as string | undefined) || request.id || 'unknown';

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let code = 'INTERNAL_SERVER_ERROR';
    let message = 'An unexpected server error occurred.';
    let details: unknown;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object' && res !== null) {
        const obj = res as Record<string, unknown>;
        message =
          typeof obj.message === 'string'
            ? obj.message
            : Array.isArray(obj.message)
              ? obj.message.join('; ')
              : exception.message;
        details = obj.details;
      }
      code = `HTTP_${status}`;
    } else if (exception instanceof Error) {
      this.logger.error(exception.message, exception.stack, 'HttpExceptionFilter');
    }

    const body: ApiErrorResponse = {
      success: false,
      error: {
        code,
        message,
        requestId,
        timestamp: new Date().toISOString(),
        ...(details !== undefined ? { details } : {}),
      },
    };

    void reply.status(status).send(body);
  }
}
