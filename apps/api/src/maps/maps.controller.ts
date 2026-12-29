import { Controller, Get, Inject, Query, Version } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { RouteEstimateQuerySchema } from '@safarnama/validation';
import type { z } from 'zod';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { MapsService } from './maps.service.js';

type RouteEstimateQueryDto = z.infer<typeof RouteEstimateQuerySchema>;

@ApiTags('Maps')
@Controller('maps')
export class MapsController {
  constructor(
    @Inject(MapsService)
    private readonly mapsService: MapsService,
  ) {}

  @Get('config')
  @Version('1')
  @ApiOperation({ summary: 'Return client MapLibre GL JS provider config and tile attribution policy' })
  getConfig() {
    return this.mapsService.getClientConfig();
  }

  @Get('route-estimate')
  @Version('1')
  @ApiOperation({ summary: 'Estimate corridor distance and travel duration (always marked non-live estimated)' })
  async estimateRoute(
    @Query(new ZodValidationPipe(RouteEstimateQuerySchema)) query: RouteEstimateQueryDto,
  ) {
    return this.mapsService.estimateRoute(
      { lat: query.originLat, lng: query.originLng },
      { lat: query.destLat, lng: query.destLng },
      query.mode,
    );
  }
}
