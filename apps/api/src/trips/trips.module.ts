import { Module } from '@nestjs/common';
import { DestinationsModule } from '../destinations/destinations.module.js';
import { MapsModule } from '../maps/maps.module.js';
import { BudgetEstimatorService } from './budget-estimator.service.js';
import { RoutePlannerService } from './route-planner.service.js';
import { TripsController } from './trips.controller.js';
import { TripsService } from './trips.service.js';

@Module({
  imports: [DestinationsModule, MapsModule],
  controllers: [TripsController],
  providers: [RoutePlannerService, BudgetEstimatorService, TripsService],
  exports: [TripsService, RoutePlannerService, BudgetEstimatorService],
})
export class TripsModule {}
