import { Column, Entity, JoinTable, ManyToMany } from 'typeorm';
import { BaseEntity } from './base.entity.js';
import { Product } from './product.entity.js';

@Entity('vehicles')
export class Vehicle extends BaseEntity {
  @Column({ type: 'varchar', length: 80 })
  make!: string;

  @Column({ type: 'varchar', length: 80 })
  model!: string;

  @Column({ name: 'year_from', type: 'int', nullable: true })
  yearFrom!: number | null;

  @Column({ name: 'year_to', type: 'int', nullable: true })
  yearTo!: number | null;

  @ManyToMany(() => Product, (product) => product.vehicles)
  @JoinTable({
    name: 'product_vehicles',
    joinColumn: { name: 'vehicle_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'product_id', referencedColumnName: 'id' },
  })
  products!: Product[];
}