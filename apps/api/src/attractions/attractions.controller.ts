import { Controller, Get, Inject, Param, Query, Version } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AttractionFilterQuerySchema, LocaleSchema } from '@safarnama/validation';
import type { z } from 'zod';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { AttractionsService } from './attractions.service.js';

type AttractionQueryDto = z.infer<typeof AttractionFilterQuerySchema>;
type LocaleDto = z.infer<typeof LocaleSchema>;

@ApiTags('Attractions')
@Controller('attractions')
export class AttractionsController {
  constructor(
    @Inject(AttractionsService)
    private readonly attractionsService: AttractionsService,
  ) {}

  @Get()
  @Version('1')
  @ApiOperation({ summary: 'List published attractions with kind, destination, and PostGIS radius filters' })
  async listAttractions(
    @Query(new ZodValidationPipe(AttractionFilterQuerySchema)) query: AttractionQueryDto,
  ) {
    return this.attractionsService.listPublished(query);
  }

  @Get(':slug')
  @Version('1')
  @ApiOperation({ summary: 'Get published attraction detail and opening guidance by slug' })
  async getBySlug(
    @Param('slug') slug: string,
    @Query('locale', new ZodValidationPipe(LocaleSchema.default('en'))) locale: LocaleDto,
  ) {
    return this.attractionsService.getPublishedBySlug(slug, locale);
  }
}
