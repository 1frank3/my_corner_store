export class PurchasesDomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PurchasesDomainError';
  }
}
