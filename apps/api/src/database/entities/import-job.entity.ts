import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from './base.entity.js';

@Entity('import_jobs')
export class ImportJob extends BaseEntity {
  @ManyToOne('UserEntity', { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'user_id' })
  user!: unknown | null;

  @Column({ name: 'user_id', type: 'int', nullable: true })
  userId!: number | null;

  @Column({ name: 'source_type', type: 'varchar', length: 10 })
  sourceType!: string;

  @Column({ name: 'file_name', type: 'varchar', length: 255 })
  fileName!: string;

  @Column({ name: 'status', type: 'varchar', length: 20, default: 'processing' })
  status!: string;

  @Column({ name: 'total_rows', type: 'int', default: 0 })
  totalRows!: number;

  @Column({ name: 'inserted_rows', type: 'int', default: 0 })
  insertedRows!: number;

  @Column({ name: 'updated_rows', type: 'int', default: 0 })
  updatedRows!: number;

  @Column({ name: 'error_rows', type: 'int', default: 0 })
  errorRows!: number;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  errors!: unknown[];

  @Column({ name: 'finished_at', type: 'timestamptz', nullable: true })
  finishedAt!: Date | null;
}