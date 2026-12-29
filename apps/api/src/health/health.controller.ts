import { Controller, Get, Inject, ServiceUnavailableException, Version } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { HealthPayload, ReadinessPayload } from '@safarnama/shared-types';
import { getApiEnv } from '../config/env.js';
import { DatabaseService } from '../database/database.service.js';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(
    @Inject(DatabaseService)
    private readonly database: DatabaseService,
  ) {}

  @Get()
  @Version('1')
  @ApiOperation({ summary: 'Service liveness check' })
  @ApiResponse({ status: 200, description: 'API process is alive' })
  getLiveness(): HealthPayload {
    const env = getApiEnv();
    return {
      status: 'ok',
      service: 'safarnama-api',
      uptimeSeconds: Math.round(process.uptime()),
      environment: env.NODE_ENV,
    };
  }

  @Get('ready')
  @Version('1')
  @ApiOperation({ summary: 'Service & PostgreSQL/PostGIS readiness check' })
  @ApiResponse({ status: 200, description: 'API and PostgreSQL/PostGIS are ready' })
  @ApiResponse({ status: 503, description: 'Database dependency is unavailable' })
  async getReadiness(): Promise<ReadinessPayload> {
    const dbProbe = await this.database.checkReadiness();
    if (dbProbe.status !== 'up') {
      throw new ServiceUnavailableException({
        message: 'PostgreSQL/PostGIS readiness check failed',
        details: {
          status: 'degraded',
          service: 'safarnama-api',
          checks: { database: dbProbe },
        },
      });
    }

    return {
      status: 'ready',
      service: 'safarnama-api',
      checks: {
        database: dbProbe,
      },
    };
  }
}
