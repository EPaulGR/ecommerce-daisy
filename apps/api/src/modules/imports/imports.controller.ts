import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  Req,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { ImportsService } from './imports.service.js';

@Controller('imports')
@UseGuards(JwtAuthGuard)
export class ImportsController {
  constructor(private readonly imports: ImportsService) {}

  private userId(req: { user?: { sub?: number } }): number | null {
    return req.user?.sub ? Number(req.user.sub) : null;
  }

  @Get()
  history() {
    return this.imports.history();
  }

  @Get(':id')
  getJob(@Param('id', ParseIntPipe) id: number) {
    return this.imports.getJob(id);
  }

  @Post('excel')
  @Roles('admin', 'editor')
  @UseInterceptors(FileInterceptor('file'))
  importExcel(
    @UploadedFile() file: { buffer: Buffer } | undefined,
    @Req() req: { user?: { sub?: number } },
  ) {
    if (!file) throw new Error('Archivo requerido');
    return this.imports.importExcel(file.buffer, this.userId(req));
  }

  @Post('xml')
  @Roles('admin', 'editor')
  @UseInterceptors(FileInterceptor('file'))
  importXml(
    @UploadedFile() file: { buffer: Buffer } | undefined,
    @Req() req: { user?: { sub?: number } },
  ) {
    if (!file) throw new Error('Archivo requerido');
    return this.imports.importXml(file.buffer, this.userId(req));
  }
}

@Controller('export')
@UseGuards(JwtAuthGuard)
export class ExportController {
  constructor(private readonly imports: ImportsService) {}

  @Get('excel')
  @Roles('admin', 'editor')
  async exportExcel(@Res() res: Response): Promise<void> {
    const buffer = await this.imports.exportExcel();
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader('Content-Disposition', 'attachment; filename="inventario.xlsx"');
    res.send(buffer);
  }
}