import { CustomerAddress } from './customer-address.entity';
import { CustomerSession } from './customer-session.entity';

export class Customer {
  id: string;
  email: string;
  phone?: string;
  password?: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;

  addresses?: CustomerAddress[];
  sessions?: CustomerSession[];
}
