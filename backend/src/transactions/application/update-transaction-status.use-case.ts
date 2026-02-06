import { Injectable, Inject } from '@nestjs/common';
import { Result } from '../../common/core/result';
import type { ITransactionsRepository } from '../domain/transactions.repository.interface';
import { Transaction } from '../entities/transaction.entity';
import type { IProductsRepository } from '../../products/domain/products.repository.interface';

interface UpdateStatusDto {
  transactionId: string;
  status: string;
  gatewayId?: string;
}

@Injectable()
export class UpdateTransactionStatusUseCase {
  constructor (
    @Inject('ITransactionsRepository')
    private readonly transactionsService: ITransactionsRepository,
    @Inject('IProductsRepository')
    private readonly productsService: IProductsRepository,
  ) { }

  async execute(dto: UpdateStatusDto): Promise<Result<Transaction>> {
    try {
      let transaction = await this.transactionsService.findOne(dto.transactionId);

      if (!transaction) {
        transaction = await this.transactionsService.findByReference(dto.transactionId);
      }

      if (!transaction) {
        return Result.fail<Transaction>('Transaction not found');
      }

      if (transaction.status !== 'PENDING') {
        return Result.fail<Transaction>(`Transaction already processed with status: ${transaction.status}`);
      }
      transaction.status = dto.status;
      if (dto.gatewayId) {
        transaction.gatewayId = dto.gatewayId;
      }

      if (dto.status === 'APPROVED' && transaction.items) {
        for (const item of transaction.items) {
          const product = item.product;
          if (product) {
            const quantityToDeduct = item.quantity;

            if (product.stock >= quantityToDeduct) {
              await this.productsService.update(product.id, {
                stock: product.stock - quantityToDeduct
              });
            } else {
              return Result.fail<Transaction>(`Insufficient stock for product ${product.name}. Available: ${product.stock}, Required: ${quantityToDeduct}`);
            }
          }
        }
      }

      await this.transactionsService.update(transaction.id, {
        status: transaction.status,
        gatewayId: transaction.gatewayId
      });

      const updatedTransaction = await this.transactionsService.findOne(transaction.id);
      return Result.ok<Transaction>(updatedTransaction!);
    } catch (error) {
      return Result.fail<Transaction>(error.message);
    }
  }
}
