import { UserRole } from './user-role.entity';
import { PlatformAdminProfile } from '../../platform/entities/platform-admin-profile.entity';
import { RestaurantProfile } from '../../restaurant/entities/restaurant-profile.entity';
import { DriverProfile } from '../../driver/entities/driver-profile.entity';

export class User {
  id: string;
  email: string;
  phone?: string;
  password?: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;

  roles?: UserRole[];
  platformAdminProfile?: PlatformAdminProfile;
  restaurantProfile?: RestaurantProfile;
  driverProfile?: DriverProfile;
}
