import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Public, Roles } from '../auth/roles.decorator.js';
import { ImagesService } from './images.service.js';

@Controller()
export class ImagesController {
  constructor(private readonly images: ImagesService) {}

  /** Público: imágenes de un producto */
  @Public()
  @Get('products/:id/images')
  findByProduct(@Param('id', ParseIntPipe) id: number) {
    return this.images.findByProduct(id);
  }

  @Post('products/:id/images')
  @UseGuards(JwtAuthGuard)
  @Roles('admin', 'editor')
  @UseInterceptors(FileInterceptor('file'))
  upload(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file: { buffer: Buffer; originalname: string; mimetype: string },
    @Body('altText') altText?: string,
  ) {
    if (!file) throw new Error('Archivo requerido');
    return this.images.upload(id, file, altText);
  }

  @Post('images/:id/primary')
  @UseGuards(JwtAuthGuard)
  @Roles('admin', 'editor')
  setPrimary(@Param('id', ParseIntPipe) id: number) {
    return this.images.setPrimary(id);
  }

  @Delete('images/:id')
  @UseGuards(JwtAuthGuard)
  @Roles('admin', 'editor')
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.images.remove(id);
  }
}