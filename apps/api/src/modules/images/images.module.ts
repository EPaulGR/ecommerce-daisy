import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductImage } from '../../database/entities/product-image.entity.js';
import { Product } from '../../database/entities/product.entity.js';
import { AuthModule } from '../auth/auth.module.js';
import { ImagesController } from './images.controller.js';
import { ImagesService } from './images.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([ProductImage, Product]),
    AuthModule,
  ],
  controllers: [ImagesController],
  providers: [ImagesService],
  exports: [ImagesService],
})
export class ImagesModule {}