import { Controller, Get, Post, Body, Patch, Param, Delete, HttpException, HttpStatus, Headers, Header } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { TransactionsService } from './transactions.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { CreateTransactionUseCase } from './application/create-transaction.use-case';
import { UpdateTransactionStatusUseCase } from './application/update-transaction-status.use-case';
import { ProcessPaymentUseCase } from './application/process-payment.use-case';
import { SyncTransactionStatusUseCase } from './application/sync-transaction-status.use-case';
import { Inject } from '@nestjs/common';
import type { IPaymentGateway } from '../payment-gateway/payment-gateway.interface';

import { EncryptionService } from '../common/services/encryption.service';

interface WompiWebhookBody {
  event: string;
  data: {
    transaction: {
      id: string;
      reference: string;
      status: string;
      amount_in_cents: number;
    }
  };
  signature: {
    checksum: string;
  };
}

@ApiTags('transactions')
@Controller('transactions')
export class TransactionsController {
  constructor (
    private readonly transactionsService: TransactionsService,
    private readonly createTransactionUseCase: CreateTransactionUseCase,
    private readonly updateTransactionStatusUseCase: UpdateTransactionStatusUseCase,
    private readonly processPaymentUseCase: ProcessPaymentUseCase,
    private readonly syncTransactionStatusUseCase: SyncTransactionStatusUseCase,
    private readonly encryptionService: EncryptionService,
    @Inject('IPaymentGateway')
    private readonly paymentGatewayService: IPaymentGateway,
  ) { }

  @Post()
  @ApiOperation({ summary: 'Create a new transaction and get gateway data' })
  async create(@Body() createTransactionDto: CreateTransactionDto) {
    const result = await this.createTransactionUseCase.execute(createTransactionDto);
    if (result.isFailure) {
      throw new HttpException(result.error!, HttpStatus.BAD_REQUEST);
    }
    return result.getValue();
  }

  @Post(':id/pay')
  @ApiOperation({ summary: 'Process payment for a specific transaction' })
  async pay(
    @Param('id') id: string,
    @Body() body: {
      card?: {
        number: string;
        cvc: string;
        expMonth: string;
        expYear: string;
        cardHolder: string;
      };
      encryptedCard?: string;
      acceptanceToken: string;
      installments?: number;
      sessionId?: string;
      deviceId?: string;
    }
  ) {
    let cardData = body.card;

    if (body.encryptedCard) {
      cardData = this.encryptionService.decrypt(body.encryptedCard);
    }

    if (!cardData) {
      throw new HttpException('Card data is required', HttpStatus.BAD_REQUEST);
    }

    const result = await this.processPaymentUseCase.execute({
      transactionId: id,
      ...body,
      card: cardData
    });

    if (result.isFailure) {
      throw new HttpException(result.error!, HttpStatus.BAD_REQUEST);
    }
    return result.getValue();
  }

  @Post('webhook')
  @ApiOperation({ summary: 'Process Wompi webhook events' })
  async handleWebhook(
    @Body() body: WompiWebhookBody,
    @Headers('x-event-checksum') headerChecksum: string
  ) {
    const checksum = headerChecksum || body.signature?.checksum;

    const isValid = this.paymentGatewayService.isValidWebhookSignature(body, checksum);
    if (!isValid) {
      throw new HttpException('Invalid signature', HttpStatus.UNAUTHORIZED);
    }

    const { data, event } = body;

    if (event === 'transaction.updated') {
      const transaction = data.transaction;
      const result = await this.updateTransactionStatusUseCase.execute({
        transactionId: transaction.reference,
        status: transaction.status,
        gatewayId: transaction.id
      });

      if (result.isFailure) {
        return { success: false, error: result.error };
      }
    }

    return { success: true };
  }

  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { status: string; gatewayId?: string }
  ) {
    const result = await this.updateTransactionStatusUseCase.execute({
      transactionId: id,
      ...body
    });
    if (result.isFailure) {
      throw new HttpException(result.error!, HttpStatus.BAD_REQUEST);
    }
    return result.getValue();
  }

  @Get()
  @ApiOperation({ summary: 'List all transactions' })
  findAll() {
    return this.transactionsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a transaction by ID' })
  @Header('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate')
  @Header('Pragma', 'no-cache')
  @Header('Expires', '0')
  async findOne(@Param('id') id: string) {
    const syncResult = await this.syncTransactionStatusUseCase.execute(id);
    if (syncResult.isFailure) {
      return this.transactionsService.findOne(id);
    }
    return syncResult.getValue();
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a transaction (Admin)' })
  update(@Param('id') id: string, @Body() updateTransactionDto: UpdateTransactionDto) {
    return this.transactionsService.update(id, updateTransactionDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a transaction' })
  remove(@Param('id') id: string) {
    return this.transactionsService.remove(id);
  }
}
