import { Injectable, Inject } from '@nestjs/common';
import { Result } from '../../common/core/result';
import type { IPaymentGateway } from '../../payment-gateway/payment-gateway.interface';
import type { ITransactionsRepository } from '../domain/transactions.repository.interface';
import { CreateTransactionDto } from '../dto/create-transaction.dto';
import { Transaction } from '../entities/transaction.entity';
import { TransactionItem } from '../entities/transaction-item.entity';
import type { IProductsRepository } from '../../products/domain/products.repository.interface';

@Injectable()
export class CreateTransactionUseCase {
  private readonly PLATFORM_FEE_PERCENTAGE = 0.05;
  private readonly DELIVERY_FEE = 15000;

  constructor (
    @Inject('ITransactionsRepository')
    private readonly transactionsService: ITransactionsRepository,
    @Inject('IProductsRepository')
    private readonly productsService: IProductsRepository,
    @Inject('IPaymentGateway')
    private readonly paymentGatewayService: IPaymentGateway,
  ) { }

  async execute(dto: CreateTransactionDto): Promise<Result<Transaction>> {
    try {
      let subtotal = 0;
      const transactionItems: Partial<TransactionItem>[] = [];

      for (const itemDto of dto.items) {
        const product = await this.productsService.findOne(itemDto.productId);
        if (!product) {
          return Result.fail<Transaction>(`Product with id ${itemDto.productId} not found`);
        }

        if (product.stock < itemDto.quantity) {
          return Result.fail<Transaction>(`Insufficient stock for product ${product.name}`);
        }

        subtotal += product.price * itemDto.quantity;

        transactionItems.push({
          productId: product.id,
          quantity: itemDto.quantity,
          unitPrice: product.price
        });
      }

      const platformFee = Math.round(subtotal * this.PLATFORM_FEE_PERCENTAGE);
      const total = subtotal + platformFee + this.DELIVERY_FEE;

      const reference = `REF-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const transactionData: Partial<Transaction> = {
        reference,
        amount: subtotal,
        deliveryFee: this.DELIVERY_FEE,
        total,
        status: 'PENDING',
        customerId: dto.customerId,
        items: transactionItems as TransactionItem[]
      };

      const transaction = await this.transactionsService.createTransactionWithDetails(transactionData, dto.deliveryInfo);

      const merchantData = await this.paymentGatewayService.getPresignedAcceptance();
      const acceptanceToken = merchantData.data.presigned_acceptance.acceptance_token;
      const signature = this.paymentGatewayService.generateSignature(transaction.reference, transaction.total, 'COP');

      return Result.ok<Transaction & { acceptanceToken: string; signature: string; publicKey: string }>({
        ...transaction,
        acceptanceToken,
        signature,
        publicKey: (this.paymentGatewayService as any).pubKey
      } as any);
    } catch (error) {
      return Result.fail<Transaction>(error instanceof Error ? error.message : 'Unknown error');
    }
  }
}
