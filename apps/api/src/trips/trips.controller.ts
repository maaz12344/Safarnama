import { Body, Controller, Get, Headers, Inject, Param, Patch, Post, Version } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CreateTripSchema,
  GenerateTripInputSchema,
  UpdateTripSchema,
} from '@safarnama/validation';
import type { z } from 'zod';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { TripsService } from './trips.service.js';

type GenerateTripDto = z.infer<typeof GenerateTripInputSchema>;
type CreateTripDto = z.infer<typeof CreateTripSchema>;
type UpdateTripDto = z.infer<typeof UpdateTripSchema>;

@ApiTags('Trips')
@Controller('trips')
export class TripsController {
  constructor(
    @Inject(TripsService)
    private readonly tripsService: TripsService,
  ) {}

  @Post('generate-preview')
  @Version('1')
  @ApiOperation({ summary: 'Generate ordered multi-day itinerary preview with INR budget estimate' })
  async generatePreview(
    @Body(new ZodValidationPipe(GenerateTripInputSchema)) body: GenerateTripDto,
  ) {
    return this.tripsService.generatePreview(body);
  }

  @Post()
  @Version('1')
  @ApiOperation({ summary: 'Persist a planned itinerary and return shareSlug + one-time ownerToken' })
  async createTrip(@Body(new ZodValidationPipe(CreateTripSchema)) body: CreateTripDto) {
    return this.tripsService.create(body);
  }

  @Patch(':id')
  @Version('1')
  @ApiHeader({
    name: 'x-trip-owner-token',
    required: true,
    description: 'Owner secret token returned when trip was saved',
  })
  @ApiOperation({ summary: 'Update a saved itinerary (requires valid x-trip-owner-token)' })
  async updateTrip(
    @Param('id') id: string,
    @Headers('x-trip-owner-token') ownerToken: string | undefined,
    @Body(new ZodValidationPipe(UpdateTripSchema)) body: UpdateTripDto,
  ) {
    return this.tripsService.update(id, ownerToken, body);
  }

  @Get('shared/:shareSlug')
  @Version('1')
  @ApiOperation({ summary: 'Retrieve a read-only shared itinerary without private owner metadata' })
  async getSharedTrip(@Param('shareSlug') shareSlug: string) {
    return this.tripsService.getByShareSlug(shareSlug);
  }
}
