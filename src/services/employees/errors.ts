export class EmployeesDomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'EmployeesDomainError';
  }
}
