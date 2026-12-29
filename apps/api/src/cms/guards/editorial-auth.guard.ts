import { createHash, timingSafeEqual } from 'node:crypto';
import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { getApiEnv } from '../../config/env.js';

function constantTimeTokenMatch(provided: string, expected: string): boolean {
  const providedDigest = createHash('sha256').update(provided).digest();
  const expectedDigest = createHash('sha256').update(expected).digest();
  return timingSafeEqual(providedDigest, expectedDigest);
}

@Injectable()
export class EditorialAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const env = getApiEnv();
    if (!env.CMS_API_TOKEN || env.CMS_API_TOKEN.trim().length === 0) {
      throw new ServiceUnavailableException(
        'Editorial CMS authentication is not configured (CMS_API_TOKEN is empty).',
      );
    }

    const request = context.switchToHttp().getRequest<FastifyRequest>();
    const authHeader = request.headers.authorization;
    if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing Bearer token for editorial CMS operation.');
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token || !constantTimeTokenMatch(token, env.CMS_API_TOKEN)) {
      throw new UnauthorizedException('Invalid editorial CMS Bearer token.');
    }

    return true;
  }
}
