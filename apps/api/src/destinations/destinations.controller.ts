import { Controller, Get, Inject, Param, Query, Version } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import {
  DestinationFilterQuerySchema,
  LocaleSchema,
  NearbyQuerySchema,
} from '@safarnama/validation';
import type { z } from 'zod';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { DestinationsService } from './destinations.service.js';

type DestinationQueryDto = z.infer<typeof DestinationFilterQuerySchema>;
type NearbyQueryDto = z.infer<typeof NearbyQuerySchema>;
type LocaleDto = z.infer<typeof LocaleSchema>;

@ApiTags('Destinations')
@Controller('destinations')
export class DestinationsController {
  constructor(
    @Inject(DestinationsService)
    private readonly destinationsService: DestinationsService,
  ) {}

  @Get()
  @Version('1')
  @ApiOperation({ summary: 'Search and filter published destinations with pagination and bbox' })
  async listDestinations(
    @Query(new ZodValidationPipe(DestinationFilterQuerySchema)) query: DestinationQueryDto,
  ) {
    return this.destinationsService.listPublished(query);
  }

  @Get('nearby')
  @Version('1')
  @ApiOperation({ summary: 'Find published destinations within radius (km) using PostGIS ST_DWithin' })
  @ApiQuery({ name: 'lat', required: true, type: Number })
  @ApiQuery({ name: 'lng', required: true, type: Number })
  @ApiQuery({ name: 'radiusKm', required: false, type: Number })
  async findNearby(@Query(new ZodValidationPipe(NearbyQuerySchema)) query: NearbyQueryDto) {
    return this.destinationsService.findNearby(query);
  }

  @Get(':slug')
  @Version('1')
  @ApiOperation({ summary: 'Get full published destination dossier by slug' })
  async getBySlug(
    @Param('slug') slug: string,
    @Query('locale', new ZodValidationPipe(LocaleSchema.default('en'))) locale: LocaleDto,
  ) {
    return this.destinationsService.getPublishedBySlug(slug, locale);
  }
}
