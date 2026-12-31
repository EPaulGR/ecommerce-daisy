import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Product } from '../../database/entities/product.entity.js';
import { ProductImage } from '../../database/entities/product-image.entity.js';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto.js';
import { QueryProductsDto } from './dto/query-products.dto.js';

export interface PaginatedResult<T> {
  data: T[];
  page: number;
  limit: number;
  total: number;
}

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly products: Repository<Product>,
    @InjectRepository(ProductImage)
    private readonly images: Repository<ProductImage>,
  ) {}

  /** Imagen principal (o la primera) por producto, en una sola consulta. */
  async getPrimaryImages(
    productIds: number[],
  ): Promise<{ productId: number; url: string; altText: string | null }[]> {
    if (productIds.length === 0) return [];
    const images = await this.images.find({
      where: { productId: In(productIds) },
      order: { isPrimary: 'DESC', sortOrder: 'ASC' },
    });
    const byProduct = new Map<
      number,
      { productId: number; url: string; altText: string | null }
    >();
    for (const img of images) {
      if (!byProduct.has(img.productId)) {
        byProduct.set(img.productId, {
          productId: img.productId,
          url: img.url,
          altText: img.altText,
        });
      }
    }
    return [...byProduct.values()];
  }

  async findAll(query: QueryProductsDto): Promise<PaginatedResult<Product>> {
    const page = query.page ?? 1;
    const limit = Math.min(query.limit ?? 20, 100);

    const qb = this.products
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.brand', 'brand')
      .leftJoinAndSelect('product.category', 'category')
      .where('product.is_active = :active', { active: true });

    if (query.q) {
      qb.andWhere(
        '(product.name ILIKE :q OR product.sku ILIKE :q OR product.part_number ILIKE :q)',
        { q: `%${query.q}%` },
      );
    }
    if (query.categoryId) {
      qb.andWhere('product.category_id = :categoryId', {
        categoryId: query.categoryId,
      });
    }
    if (query.brandId) {
      qb.andWhere('product.brand_id = :brandId', { brandId: query.brandId });
    }

    const [data, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .orderBy('product.name', 'ASC')
      .getManyAndCount();

    return { data, page, limit, total };
  }

  async findOne(id: number): Promise<Product> {
    const product = await this.products.findOne({
      where: { id },
      relations: {
        brand: true,
        category: true,
        vehicles: true,
        engines: true,
      },
    });
    if (!product) throw new NotFoundException(`Producto ${id} no encontrado`);
    return product;
  }

  create(dto: CreateProductDto): Promise<Product> {
    const product = this.products.create(dto);
    return this.products.save(product);
  }

  async update(id: number, dto: UpdateProductDto): Promise<Product> {
    const product = await this.findOne(id);
    Object.assign(product, dto);
    return this.products.save(product);
  }

  async remove(id: number): Promise<void> {
    const result = await this.products.delete(id);
    if (!result.affected)
      throw new NotFoundException(`Producto ${id} no encontrado`);
  }
}