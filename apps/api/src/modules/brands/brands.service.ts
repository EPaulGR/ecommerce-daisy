import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Brand } from '../../database/entities/brand.entity.js';
import { CreateBrandDto, UpdateBrandDto } from './dto/brand.dto.js';

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

@Injectable()
export class BrandsService {
  constructor(
    @InjectRepository(Brand)
    private readonly brands: Repository<Brand>,
  ) {}

  findAll(): Promise<Brand[]> {
    return this.brands.find({ order: { name: 'ASC' } });
  }

  async findOne(id: number): Promise<Brand> {
    const brand = await this.brands.findOne({ where: { id } });
    if (!brand) throw new NotFoundException(`Marca ${id} no encontrada`);
    return brand;
  }

  create(dto: CreateBrandDto): Promise<Brand> {
    const brand = this.brands.create({
      name: dto.name,
      slug: toSlug(dto.name),
    });
    return this.brands.save(brand);
  }

  async update(id: number, dto: UpdateBrandDto): Promise<Brand> {
    const brand = await this.findOne(id);
    if (dto.name) {
      brand.name = dto.name;
      brand.slug = toSlug(dto.name);
    }
    return this.brands.save(brand);
  }

  async remove(id: number): Promise<void> {
    const result = await this.brands.delete(id);
    if (!result.affected) throw new NotFoundException(`Marca ${id} no encontrada`);
  }
}