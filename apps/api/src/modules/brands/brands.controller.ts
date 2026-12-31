import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { Brand } from '../../database/entities/brand.entity.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Public, Roles } from '../auth/roles.decorator.js';
import { BrandsService } from './brands.service.js';
import { CreateBrandDto, UpdateBrandDto } from './dto/brand.dto.js';

@Controller('brands')
@UseGuards(JwtAuthGuard)
export class BrandsController {
  constructor(private readonly brands: BrandsService) {}

  @Public()
  @Get()
  findAll(): Promise<Brand[]> {
    return this.brands.findAll();
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Brand> {
    return this.brands.findOne(id);
  }

  @Post()
  @Roles('admin', 'editor')
  create(@Body() dto: CreateBrandDto): Promise<Brand> {
    return this.brands.create(dto);
  }

  @Put(':id')
  @Roles('admin', 'editor')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBrandDto,
  ): Promise<Brand> {
    return this.brands.update(id, dto);
  }

  @Delete(':id')
  @Roles('admin', 'editor')
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.brands.remove(id);
  }
}