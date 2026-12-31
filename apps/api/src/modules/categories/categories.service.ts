import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from '../../database/entities/category.entity.js';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto.js';

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categories: Repository<Category>,
  ) {}

  findAll(): Promise<Category[]> {
    return this.categories.find({ order: { name: 'ASC' } });
  }

  async findOne(id: number): Promise<Category> {
    const category = await this.categories.findOne({ where: { id } });
    if (!category) throw new NotFoundException(`Categoría ${id} no encontrada`);
    return category;
  }

  create(dto: CreateCategoryDto): Promise<Category> {
    const category = this.categories.create({
      name: dto.name,
      slug: toSlug(dto.name),
      parentId: dto.parentId ?? null,
      isActive: dto.isActive ?? true,
    });
    return this.categories.save(category);
  }

  async update(id: number, dto: UpdateCategoryDto): Promise<Category> {
    const category = await this.findOne(id);
    if (dto.name) {
      category.name = dto.name;
      category.slug = toSlug(dto.name);
    }
    if (dto.parentId !== undefined) category.parentId = dto.parentId;
    if (dto.isActive !== undefined) category.isActive = dto.isActive;
    return this.categories.save(category);
  }

  async remove(id: number): Promise<void> {
    const result = await this.categories.delete(id);
    if (!result.affected)
      throw new NotFoundException(`Categoría ${id} no encontrada`);
  }
}