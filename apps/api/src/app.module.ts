import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { BrandsModule } from './modules/brands/brands.module.js';
import { CategoriesModule } from './modules/categories/categories.module.js';
import { ProductsModule } from './modules/products/products.module.js';
import { ImportsModule } from './modules/imports/imports.module.js';
import { ImagesModule } from './modules/images/images.module.js';
import { ProductImage } from './database/entities/product-image.entity.js';
import { Brand } from './database/entities/brand.entity.js';
import { Category } from './database/entities/category.entity.js';
import { Product } from './database/entities/product.entity.js';
import { Vehicle } from './database/entities/vehicle.entity.js';
import { Engine } from './database/entities/engine.entity.js';
import { ImportJob } from './database/entities/import-job.entity.js';
import { RoleEntity, UserEntity } from './database/entities/user.entity.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'api',
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres' as const,
        url: config.get<string>('DATABASE_URL'),
        entities: [
          Brand,
          Category,
          Product,
          Vehicle,
          Engine,
          ImportJob,
          ProductImage,
          RoleEntity,
          UserEntity,
        ],
        // En desarrollo se sincroniza el esquema; en producción usar migraciones.
        synchronize: config.get<string>('NODE_ENV') !== 'production',
        logging: config.get<string>('NODE_ENV') !== 'production',
      }),
    }),
    AuthModule,
    BrandsModule,
    CategoriesModule,
    ProductsModule,
    ImportsModule,
    ImagesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}