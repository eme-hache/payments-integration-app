import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { Transaction } from './entities/transaction.entity';
import { Delivery } from '../deliveries/entities/delivery.entity';
import { ITransactionsRepository } from './domain/transactions.repository.interface';

@Injectable()
export class TransactionsService implements ITransactionsRepository {
  constructor (
    @InjectRepository(Transaction)
    private transactionsRepository: Repository<Transaction>,
    private dataSource: DataSource,
  ) { }

  async create(createTransactionDto: CreateTransactionDto): Promise<Transaction> {
    const transaction = this.transactionsRepository.create(createTransactionDto as any);
    return (await this.transactionsRepository.save(transaction)) as unknown as Transaction;
  }

  async createTransactionWithDetails(transactionData: any, deliveryInfo: any): Promise<Transaction> {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const transaction = queryRunner.manager.create(Transaction, transactionData);
      const savedTransaction = await queryRunner.manager.save(transaction);

      const delivery = queryRunner.manager.create(Delivery, {
        ...deliveryInfo,
        transactionId: savedTransaction.id,
        customerId: savedTransaction.customerId,
        status: 'PENDING',
      });
      await queryRunner.manager.save(delivery);

      await queryRunner.commitTransaction();

      const result = await this.transactionsRepository.findOne({
        where: { id: savedTransaction.id },
        relations: ['customer', 'delivery'],
      });
      return result as Transaction;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  findAll() {
    return this.transactionsRepository.find({ relations: ['customer', 'delivery', 'items', 'items.product'] });
  }

  findOne(id: string) {
    return this.transactionsRepository.findOne({
      where: { id },
      relations: ['customer', 'delivery', 'items', 'items.product']
    });
  }

  findByReference(reference: string) {
    return this.transactionsRepository.findOne({
      where: { reference },
      relations: ['customer', 'delivery', 'items', 'items.product']
    });
  }

  update(id: string, updateTransactionDto: UpdateTransactionDto) {
    return this.transactionsRepository.update(id, updateTransactionDto);
  }

  remove(id: string) {
    return this.transactionsRepository.delete(id);
  }
}
