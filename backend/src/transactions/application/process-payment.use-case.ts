import { Injectable, Inject } from '@nestjs/common';
import { Result } from '../../common/core/result';
import type { IPaymentGateway } from '../../payment-gateway/payment-gateway.interface';
import type { ITransactionsRepository } from '../domain/transactions.repository.interface';
import { Transaction } from '../entities/transaction.entity';

export interface ProcessPaymentDto {
  transactionId: string;
  acceptanceToken: string;
  installments?: number;
  sessionId?: string;
  deviceId?: string;
  card?: {
    number: string;
    cvc: string;
    expMonth: string;
    expYear: string;
    cardHolder: string;
  };
}

import { UpdateTransactionStatusUseCase } from './update-transaction-status.use-case';

@Injectable()
export class ProcessPaymentUseCase {
  constructor (
    @Inject('ITransactionsRepository')
    private readonly transactionsService: ITransactionsRepository,
    @Inject('IPaymentGateway')
    private readonly paymentGatewayService: IPaymentGateway,
    private readonly updateTransactionStatusUseCase: UpdateTransactionStatusUseCase,
  ) { }

  async execute(dto: ProcessPaymentDto): Promise<Result<Transaction>> {
    try {
      const transaction = await this.transactionsService.findOne(dto.transactionId);
      if (!transaction) {
        return Result.fail<Transaction>('Transaction not found');
      }

      if (transaction.status !== 'PENDING') {
        return Result.fail<Transaction>(`Transaction is already in status: ${transaction.status}`);
      }

      let cardToken = '';
      if (dto.card) {

        const tokenResponse = await this.paymentGatewayService.tokenizeCard({
          number: dto.card.number.replace(/\s/g, ''),
          cvc: dto.card.cvc,
          exp_month: dto.card.expMonth,
          exp_year: dto.card.expYear,
          card_holder: dto.card.cardHolder,
        });
        cardToken = tokenResponse.data.id;
      } else {
        return Result.fail<Transaction>('Raw card data is required for backend tokenization');
      }

      const amountInCents = transaction.total * 100;
      const signature = this.paymentGatewayService.generateSignature(
        transaction.reference,
        amountInCents,
        'COP'
      );

      const payload = {
        amount_in_cents: amountInCents,
        currency: 'COP',
        signature: signature,
        customer_email: transaction.customer?.email,
        payment_method: {
          type: 'CARD',
          token: cardToken,
          installments: dto.installments || 1,
        },
        reference: transaction.reference,
        acceptance_token: dto.acceptanceToken,
        session_id: dto.sessionId,
        customer_data: {
          phone_number: transaction.customer?.phoneNumber,
          full_name: transaction.customer?.fullName,
          device_id: dto.deviceId,
        },
        shipping_address: {
          address_line_1: transaction.delivery?.address,
          city: transaction.delivery?.city,
          phone_number: transaction.delivery?.phone || transaction.customer?.phoneNumber,
          region: transaction.delivery?.region,
          country: 'CO',
        }
      };

      const gatewayResponse = await this.paymentGatewayService.createTransaction(payload);

      if (gatewayResponse.data && gatewayResponse.data.id) {
        const updateResult = await this.updateTransactionStatusUseCase.execute({
          transactionId: transaction.id,
          status: gatewayResponse.data.status,
          gatewayId: gatewayResponse.data.id
        });

        if (updateResult.isSuccess) {
          return updateResult;
        }
      }

      const updatedTransaction = await this.transactionsService.findOne(transaction.id);
      return Result.ok<Transaction>(updatedTransaction!);
    } catch (error) {
      const isGatewayError = error && typeof error === 'object' && 'response' in error;
      const gatewayErrorData = isGatewayError ? (error as any).response?.data : null;

      console.error('Wompi Gateway Error Detail:', JSON.stringify(gatewayErrorData || (error instanceof Error ? error.message : error), null, 2));

      const detail = gatewayErrorData?.error?.messages || gatewayErrorData?.error?.reason || (error instanceof Error ? error.message : 'Unknown error');
      const readableMessage = typeof detail === 'object' ? JSON.stringify(detail) : detail;

      return Result.fail<Transaction>(`Gateway error: ${readableMessage}`);
    }
  }
}
