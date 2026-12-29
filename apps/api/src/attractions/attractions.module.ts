import { Module } from '@nestjs/common';
import { AttractionsController } from './attractions.controller.js';
import { AttractionsService } from './attractions.service.js';

@Module({
  controllers: [AttractionsController],
  providers: [AttractionsService],
  exports: [AttractionsService],
})
export class AttractionsModule {}
