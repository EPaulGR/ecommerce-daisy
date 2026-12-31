import { Column, Entity, JoinTable, ManyToMany } from 'typeorm';
import { BaseEntity } from './base.entity.js';
import { Product } from './product.entity.js';

@Entity('engines')
export class Engine extends BaseEntity {
  @Column({ type: 'varchar', length: 120 })
  name!: string;

  @Column({ name: 'displacement', type: 'varchar', length: 40, nullable: true })
  displacement!: string | null;

  @ManyToMany(() => Product, (product) => product.engines)
  @JoinTable({
    name: 'product_engines',
    joinColumn: { name: 'engine_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'product_id', referencedColumnName: 'id' },
  })
  products!: Product[];
}