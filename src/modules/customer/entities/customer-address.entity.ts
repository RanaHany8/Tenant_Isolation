import { Customer } from './customer.entity';

export class CustomerAddress {
  id: string;
  customerId: string;
  address: string;
  city?: string;
  createdAt: Date;
  updatedAt: Date;

  customer?: Customer;
}
