import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from './base.entity.js';

@Entity('brands')
export class Brand extends BaseEntity {
  @Column({ type: 'varchar', length: 120, unique: true })
  name!: string;

  @Column({ type: 'varchar', length: 140, unique: true })
  @Index()
  slug!: string;
}