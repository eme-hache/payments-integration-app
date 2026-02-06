import { Injectable, Inject } from '@nestjs/common';
import { Result } from '../../common/core/result';
import type { IPaymentGateway } from '../../payment-gateway/payment-gateway.interface';
import type { ITransactionsRepository } from '../domain/transactions.repository.interface';
import { Transaction } from '../entities/transaction.entity';
import { UpdateTransactionStatusUseCase } from './update-transaction-status.use-case';

@Injectable()
export class SyncTransactionStatusUseCase {
  constructor (
    @Inject('ITransactionsRepository')
    private readonly transactionsService: ITransactionsRepository,
    @Inject('IPaymentGateway')
    private readonly paymentGatewayService: IPaymentGateway,
    private readonly updateTransactionStatusUseCase: UpdateTransactionStatusUseCase,
  ) { }

  async execute(transactionId: string): Promise<Result<Transaction>> {
    try {
      const transaction = await this.transactionsService.findOne(transactionId);
      if (!transaction) {
        return Result.fail<Transaction>('Transaction not found');
      }

      if (transaction.status !== 'PENDING' || !transaction.gatewayId) {
        return Result.ok<Transaction>(transaction);
      }

      const gatewayResponse = await this.paymentGatewayService.getTransactionStatus(transaction.gatewayId);

      if (gatewayResponse.data && gatewayResponse.data.status) {
        const remoteStatus = gatewayResponse.data.status;

        if (remoteStatus !== transaction.status) {
          const updateResult = await this.updateTransactionStatusUseCase.execute({
            transactionId: transaction.id,
            status: remoteStatus,
            gatewayId: transaction.gatewayId
          });

          if (updateResult.isSuccess) {
            return updateResult;
          }
        }
      }

      return Result.ok<Transaction>(transaction);
    } catch (error: any) {
      console.error('Error syncing transaction status:', error.message);
      const transaction = await this.transactionsService.findOne(transactionId);
      return Result.ok<Transaction>(transaction!);
    }
  }
}
