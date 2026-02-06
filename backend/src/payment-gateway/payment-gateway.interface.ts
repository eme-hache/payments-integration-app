export interface IPaymentGateway {
  getPresignedAcceptance(): Promise<any>;
  generateSignature(reference: string, amountInCents: number, currency: string): string;
  createTransaction(data: any): Promise<any>;
  tokenizeCard(data: any): Promise<any>;
  isValidWebhookSignature(body: any, checksum: string): boolean;
  getTransactionStatus(gatewayId: string): Promise<any>;
}
