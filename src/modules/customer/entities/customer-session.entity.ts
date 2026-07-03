import { Customer } from './customer.entity';

export class CustomerSession {
  id: string;
  customerId: string;
  token: string;
  expiresAt: Date;
  createdAt: Date;

  customer?: Customer;
}
