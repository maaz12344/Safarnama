import { Module } from '@nestjs/common';
import { CmsController } from './cms.controller.js';
import { CmsService } from './cms.service.js';
import { EditorialAuthGuard } from './guards/editorial-auth.guard.js';

@Module({
  controllers: [CmsController],
  providers: [CmsService, EditorialAuthGuard],
  exports: [CmsService],
})
export class CmsModule {}
