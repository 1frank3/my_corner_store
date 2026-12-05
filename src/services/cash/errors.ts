export class CashDomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CashDomainError';
  }
}
