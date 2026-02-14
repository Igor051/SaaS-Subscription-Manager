import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn } from 'typeorm';
import { Subscription } from '../../subscriptions/entities/subscription.entity';
import { DiscountType } from '../../common/enums';

@Entity('promo_codes')
export class PromoCode {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  code: string;

  @Column({
    type: 'enum',
    enum: DiscountType,
  })
  discountType: DiscountType;

  @Column('decimal', { precision: 10, scale: 2 })
  discountValue: number;

  @Column({ default: true })
  isActive: boolean;

  @Column({ nullable: true })
  expiresAt?: Date;

  @Column({ nullable: true })
  usageLimit?: number;

  @Column({ default: 0 })
  usedCount: number;

  @OneToMany(() => Subscription, (subscription) => subscription.promoCode)
  subscriptions: Subscription[];

  @CreateDateColumn()
  createdAt: Date;
}