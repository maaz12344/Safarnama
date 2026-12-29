import { Controller, Get, Inject, Version } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { VirtualService } from './virtual.service.js';

@ApiTags('Virtual & AR')
@Controller('virtual')
export class VirtualController {
  constructor(
    @Inject(VirtualService)
    private readonly virtualService: VirtualService,
  ) {}

  @Get('scenes')
  @Version('1')
  @ApiOperation({
    summary: 'List 360-degree, interactive 3D, and WebXR-ready destination showcase scenes',
  })
  getScenes() {
    return this.virtualService.getVirtualScenes();
  }

  @Get('ar-reconstructions')
  @Version('1')
  @ApiOperation({
    summary: 'List documented heritage 3D/AR reconstructions with extant vs interpretive layers',
  })
  getArReconstructions() {
    return this.virtualService.getArReconstructions();
  }
}
