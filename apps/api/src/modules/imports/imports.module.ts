import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from '../../database/entities/product.entity.js';
import { Brand } from '../../database/entities/brand.entity.js';
import { Category } from '../../database/entities/category.entity.js';
import { ImportJob } from '../../database/entities/import-job.entity.js';
import { AuthModule } from '../auth/auth.module.js';
import { ExportController, ImportsController } from './imports.controller.js';
import { ImportsService } from './imports.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Product, Brand, Category, ImportJob]),
    AuthModule,
  ],
  controllers: [ImportsController, ExportController],
  providers: [ImportsService],
  exports: [ImportsService],
})
export class ImportsModule {}