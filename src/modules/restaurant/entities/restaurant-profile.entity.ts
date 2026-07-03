import { User } from '../../users/entities/user.entity';
import { Tenant } from '../../tenants/entities/tenant.entity';

export class RestaurantProfile {
  userId: string;
  tenantId: string;
  employeeCode?: string;
  jobTitle?: string;
  hireDate?: Date;
  createdAt: Date;
  updatedAt: Date;

  user?: User;
  tenant?: Tenant;
}
