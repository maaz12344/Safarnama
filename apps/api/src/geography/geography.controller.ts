import { Controller, Get, Inject, Param, Query, Version } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { StateFilterQuerySchema, type StateFilterQuerySchema as _ } from '@safarnama/validation';
import type { z } from 'zod';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { GeographyService } from './geography.service.js';

type StateQueryDto = z.infer<typeof StateFilterQuerySchema>;

@ApiTags('Geography')
@Controller()
export class GeographyController {
  constructor(
    @Inject(GeographyService)
    private readonly geographyService: GeographyService,
  ) {}

  @Get('states')
  @Version('1')
  @ApiOperation({ summary: 'List all 28 Indian States and 8 Union Territories with bilingual metadata' })
  @ApiQuery({ name: 'type', required: false, enum: ['state', 'ut'] })
  @ApiQuery({ name: 'region', required: false })
  @ApiQuery({ name: 'q', required: false })
  async listStates(
    @Query(new ZodValidationPipe(StateFilterQuerySchema)) query: StateQueryDto,
  ) {
    return this.geographyService.listStates(query);
  }

  @Get('states/:code')
  @Version('1')
  @ApiOperation({ summary: 'Get state or union territory details and districts by 2-letter code' })
  async getStateByCode(@Param('code') code: string) {
    return this.geographyService.getStateByCode(code);
  }

  @Get('regions')
  @Version('1')
  @ApiOperation({ summary: 'List geographical regions across India' })
  async listRegions() {
    return this.geographyService.listRegions();
  }

  @Get('categories')
  @Version('1')
  @ApiOperation({ summary: 'List bilingual tourism categories' })
  async listCategories() {
    return this.geographyService.listCategories();
  }
}
