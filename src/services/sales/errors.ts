export class SalesDomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SalesDomainError';
  }
}
