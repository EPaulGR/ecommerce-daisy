import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { existsSync, mkdirSync, writeFileSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { extname, basename } from 'node:path';
import { ProductImage } from '../../database/entities/product-image.entity.js';
import { Product } from '../../database/entities/product.entity.js';

const ALLOWED = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

@Injectable()
export class ImagesService {
  private readonly uploadsDir = join(process.cwd(), 'uploads', 'products');

  constructor(
    @InjectRepository(ProductImage)
    private readonly images: Repository<ProductImage>,
    @InjectRepository(Product)
    private readonly products: Repository<Product>,
  ) {
    if (!existsSync(this.uploadsDir)) mkdirSync(this.uploadsDir, { recursive: true });
  }

  async upload(
    productId: number,
    file: { buffer: Buffer; originalname: string; mimetype: string },
    altText?: string,
  ): Promise<ProductImage> {
    const product = await this.products.findOne({ where: { id: productId } });
    if (!product) throw new NotFoundException(`Producto ${productId} no encontrado`);

    const ext = extname(file.originalname).toLowerCase();
    if (!ALLOWED.has(ext)) {
      throw new BadRequestException(`Formato no permitido. Use: ${[...ALLOWED].join(', ')}`);
    }
    if (file.buffer.length > MAX_SIZE) {
      throw new BadRequestException('Imagen demasiado grande (máx. 5 MB)');
    }

    const count = await this.images.count({ where: { productId } });
    const filename = `${productId}-${Date.now()}${ext}`;
    writeFileSync(join(this.uploadsDir, filename), file.buffer);

    const image = this.images.create({
      productId,
      url: `/uploads/products/${filename}`,
      altText: altText ?? product.name,
      isPrimary: count === 0,
      sortOrder: count,
    });
    return this.images.save(image);
  }

  findByProduct(productId: number): Promise<ProductImage[]> {
    return this.images.find({
      where: { productId },
      order: { isPrimary: 'DESC', sortOrder: 'ASC' },
    });
  }

  async setPrimary(imageId: number): Promise<ProductImage> {
    const image = await this.images.findOne({ where: { id: imageId } });
    if (!image) throw new NotFoundException(`Imagen ${imageId} no encontrada`);
    await this.images.update({ productId: image.productId }, { isPrimary: false });
    image.isPrimary = true;
    return this.images.save(image);
  }

  async remove(imageId: number): Promise<void> {
    const image = await this.images.findOne({ where: { id: imageId } });
    if (!image) throw new NotFoundException(`Imagen ${imageId} no encontrada`);
    const filePath = join(process.cwd(), image.url);
    if (existsSync(filePath)) unlinkSync(filePath);
    await this.images.delete(imageId);
  }
}