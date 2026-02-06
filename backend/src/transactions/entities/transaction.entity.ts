import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToOne, JoinColumn, OneToMany } from 'typeorm';
import { Customer } from '../../customers/entities/customer.entity';
import { Delivery } from '../../deliveries/entities/delivery.entity';
import { TransactionItem } from './transaction-item.entity';

@Entity()
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  reference: string;

  @Column({ nullable: true })
  gatewayId: string;

  @Column('int')
  amount: number;

  @Column('int')
  deliveryFee: number;

  @Column('int')
  total: number;

  @Column({ default: 'PENDING' })
  status: string;

  @ManyToOne(() => Customer, (customer) => customer.transactions)
  @JoinColumn({ name: 'customerId' })
  customer: Customer;

  @Column()
  customerId: string;

  @OneToOne(() => Delivery, (delivery) => delivery.transaction)
  delivery: Delivery;

  @OneToMany(() => TransactionItem, (item) => item.transaction, { cascade: true })
  items: TransactionItem[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
