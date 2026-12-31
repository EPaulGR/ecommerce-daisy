import { Entity, JoinTable, ManyToMany } from 'typeorm';
import { Vehicle } from './vehicle.entity.js';
import { Engine } from './engine.entity.js';

@Entity('products')
export class ProductCompat {
  @ManyToMany(() => Vehicle, (vehicle) => vehicle.products)
  @JoinTable({
    name: 'product_vehicles',
    joinColumn: { name: 'product_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'vehicle_id', referencedColumnName: 'id' },
  })
  vehicles!: Vehicle[];

  @ManyToMany(() => Engine, (engine) => engine.products)
  @JoinTable({
    name: 'product_engines',
    joinColumn: { name: 'product_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'engine_id', referencedColumnName: 'id' },
  })
  engines!: Engine[];
}