import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
  Version,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CmsTransitionSchema,
  ContentStatusSchema,
  CreateDestinationCmsSchema,
  CreateMediaAssetSchema,
  CreateSourceSchema,
  PaginationQuerySchema,
  UpdateDestinationCmsSchema,
} from '@safarnama/validation';
import { z } from 'zod';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { CmsService } from './cms.service.js';
import { EditorialAuthGuard } from './guards/editorial-auth.guard.js';

const CmsListQuerySchema = PaginationQuerySchema.extend({
  status: ContentStatusSchema.optional(),
  stateCode: z.string().trim().min(2).max(4).toUpperCase().optional(),
});

type CmsListQueryDto = z.infer<typeof CmsListQuerySchema>;
type CreateDestinationDto = z.infer<typeof CreateDestinationCmsSchema>;
type UpdateDestinationDto = z.infer<typeof UpdateDestinationCmsSchema>;
type TransitionDto = z.infer<typeof CmsTransitionSchema>;
type CreateSourceDto = z.infer<typeof CreateSourceSchema>;
type CreateMediaAssetDto = z.infer<typeof CreateMediaAssetSchema>;

@ApiTags('CMS')
@ApiBearerAuth()
@UseGuards(EditorialAuthGuard)
@Controller('cms')
export class CmsController {
  constructor(
    @Inject(CmsService)
    private readonly cmsService: CmsService,
  ) {}

  @Get('destinations')
  @Version('1')
  @ApiOperation({ summary: 'List editorial destinations across all workflow states' })
  async listDestinations(
    @Query(new ZodValidationPipe(CmsListQuerySchema)) query: CmsListQueryDto,
  ) {
    return this.cmsService.listDestinations(query);
  }

  @Post('destinations')
  @Version('1')
  @ApiOperation({ summary: 'Create a destination draft with bilingual translations and revision #1' })
  async createDestination(
    @Body(new ZodValidationPipe(CreateDestinationCmsSchema)) body: CreateDestinationDto,
  ) {
    return this.cmsService.createDestinationDraft(body);
  }

  @Patch('destinations/:id')
  @Version('1')
  @ApiOperation({ summary: 'Update destination content and append an immutable revision snapshot' })
  async updateDestination(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(UpdateDestinationCmsSchema)) body: UpdateDestinationDto,
  ) {
    return this.cmsService.updateDestination(id, body);
  }

  @Post('destinations/:id/transition')
  @Version('1')
  @ApiOperation({ summary: 'Transition destination workflow status (draft/in_review/approved/published/archived)' })
  async transitionDestination(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(CmsTransitionSchema)) body: TransitionDto,
  ) {
    return this.cmsService.transitionDestinationStatus(id, body);
  }

  @Get('destinations/:id/revisions')
  @Version('1')
  @ApiOperation({ summary: 'Get immutable revision history and audit logs for a destination' })
  async getRevisions(@Param('id', ParseUUIDPipe) id: string) {
    return this.cmsService.getDestinationRevisions(id);
  }

  @Get('sources')
  @Version('1')
  @ApiOperation({ summary: 'List verified editorial sources' })
  async listSources() {
    return this.cmsService.listSources();
  }

  @Post('sources')
  @Version('1')
  @ApiOperation({ summary: 'Register an editorial attribution source' })
  async createSource(@Body(new ZodValidationPipe(CreateSourceSchema)) body: CreateSourceDto) {
    return this.cmsService.createSource(body);
  }

  @Get('media')
  @Version('1')
  @ApiOperation({ summary: 'List CMS-managed media assets' })
  async listMedia() {
    return this.cmsService.listMediaAssets();
  }

  @Post('media')
  @Version('1')
  @ApiOperation({ summary: 'Register a media asset with license and bilingual alt text' })
  async createMedia(
    @Body(new ZodValidationPipe(CreateMediaAssetSchema)) body: CreateMediaAssetDto,
  ) {
    return this.cmsService.createMediaAsset(body);
  }
}
