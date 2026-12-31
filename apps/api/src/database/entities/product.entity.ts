import { Column, Entity, Index, JoinColumn, ManyToMany, ManyToOne } from 'typeorm';
import { BaseEntity } from './base.entity.js';
import { Brand } from './brand.entity.js';
import { Category } from './category.entity.js';
import { Vehicle } from './vehicle.entity.js';
import { Engine } from './engine.entity.js';

@Entity('products')
export class Product extends BaseEntity {
  @Column({ type: 'varchar', length: 80, nullable: true, unique: true })
  sku!: string | null;

  @Column({ name: 'part_number', type: 'varchar', length: 120, nullable: true })
  @Index()
  partNumber!: string | null;

  @Column({ type: 'varchar', length: 200 })
  @Index()
  name!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @ManyToOne(() => Brand, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'brand_id' })
  brand!: Brand | null;

  @Column({ name: 'brand_id', type: 'int', nullable: true })
  brandId!: number | null;

  @ManyToOne(() => Category, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'category_id' })
  category!: Category | null;

  @Column({ name: 'category_id', type: 'int', nullable: true })
  categoryId!: number | null;

  @Column({ type: 'numeric', precision: 12, scale: 2, nullable: true })
  price!: string | null;

  @Column({ type: 'int', default: 0 })
  stock!: number;

  @Column({ name: 'price_public', default: false })
  pricePublic!: boolean;

  @Column({ name: 'stock_public', default: false })
  stockPublic!: boolean;

  @Column({
    name: 'search_vector',
    type: 'tsvector',
    nullable: true,
    select: false,
  })
  searchVector!: string | null;

  @Column({ name: 'is_active', default: true })
  isActive!: boolean;

  @ManyToMany(() => Vehicle, (vehicle) => vehicle.products)
  vehicles!: Vehicle[];

  @ManyToMany(() => Engine, (engine) => engine.products)
  engines!: Engine[];
}