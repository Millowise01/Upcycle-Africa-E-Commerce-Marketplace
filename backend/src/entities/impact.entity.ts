import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { Product } from './product.entity';

@Entity('impact')
export class Impact {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  plasticSaved: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  materialsUpcycled: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  co2Offset: number;

  @Column({ type: 'jsonb', nullable: true })
  additionalMetrics: Record<string, any>;

  @OneToOne(() => Product, (product) => product.impact)
  @JoinColumn({ name: 'productId' })
  product: Product;

  @Column({ unique: true })
  productId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

