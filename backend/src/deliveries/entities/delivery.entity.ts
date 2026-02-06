import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToOne, JoinColumn, ManyToOne } from 'typeorm';
import { Transaction } from '../../transactions/entities/transaction.entity';
import { Customer } from '../../customers/entities/customer.entity';

@Entity()
export class Delivery {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  address: string;

  @Column()
  city: string;

  @Column({ nullable: true })
  region: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ default: 'PENDING' })
  status: string;

  @OneToOne(() => Transaction, (transaction) => transaction.delivery)
  @JoinColumn()
  transaction: Transaction;

  @Column()
  transactionId: string;

  @ManyToOne(() => Customer, (customer) => customer.deliveries)
  @JoinColumn({ name: 'customerId' })
  customer: Customer;

  @Column()
  customerId: string;

  @CreateDateColumn()
  createdAt: Date;
}
