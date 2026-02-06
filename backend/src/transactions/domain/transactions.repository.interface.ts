import { Transaction } from '../entities/transaction.entity';
import { CreateTransactionDto } from '../dto/create-transaction.dto';
import { UpdateTransactionDto } from '../dto/update-transaction.dto';

export interface ITransactionsRepository {
  create(data: CreateTransactionDto | Partial<Transaction>): Promise<Transaction>;
  createTransactionWithDetails(transactionData: Partial<Transaction>, deliveryInfo: any): Promise<Transaction>;
  findAll(): Promise<Transaction[]>;
  findOne(id: string): Promise<Transaction | null>;
  findByReference(reference: string): Promise<Transaction | null>;
  update(id: string, data: UpdateTransactionDto | Partial<Transaction>): Promise<any>;
  remove(id: string): Promise<any>;
}
