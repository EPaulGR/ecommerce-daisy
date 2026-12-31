import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Product } from '../../database/entities/product.entity.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Public, Roles } from '../auth/roles.decorator.js';
import { ProductsService, PaginatedResult } from './products.service.js';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto.js';
import { QueryProductsDto } from './dto/query-products.dto.js';

@Controller('products')
@UseGuards(JwtAuthGuard)
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Public()
  @Get()
  findAll(@Query() query: QueryProductsDto): Promise<PaginatedResult<Product>> {
    return this.products.findAll(query);
  }

  /** Imágenes principales de varios productos en una sola consulta. */
  @Get('images')
  images(@Query('ids') ids?: string) {
    const list = (ids ?? '')
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isInteger(n) && n > 0);
    return this.products.getPrimaryImages(list);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Product> {
    return this.products.findOne(id);
  }

  @Post()
  @Roles('admin', 'editor')
  create(@Body() dto: CreateProductDto): Promise<Product> {
    return this.products.create(dto);
  }

  @Put(':id')
  @Roles('admin', 'editor')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductDto,
  ): Promise<Product> {
    return this.products.update(id, dto);
  }

  @Delete(':id')
  @Roles('admin', 'editor')
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.products.remove(id);
  }
}