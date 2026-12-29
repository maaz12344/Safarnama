import { Module } from '@nestjs/common';
import { AiModule } from './ai/ai.module.js';
import { AttractionsModule } from './attractions/attractions.module.js';
import { CmsModule } from './cms/cms.module.js';
import { StructuredLoggerService } from './common/structured-logger.service.js';
import { DatabaseModule } from './database/database.module.js';
import { DestinationsModule } from './destinations/destinations.module.js';
import { GeographyModule } from './geography/geography.module.js';
import { HealthModule } from './health/health.module.js';
import { MapsModule } from './maps/maps.module.js';
import { TripsModule } from './trips/trips.module.js';
import { VirtualModule } from './virtual/virtual.module.js';

@Module({
  imports: [
    DatabaseModule,
    HealthModule,
    GeographyModule,
    DestinationsModule,
    AttractionsModule,
    CmsModule,
    MapsModule,
    TripsModule,
    AiModule,
    VirtualModule,
  ],
  providers: [StructuredLoggerService],
  exports: [StructuredLoggerService],
})
export class AppModule {}
