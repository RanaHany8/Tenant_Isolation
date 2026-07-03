import { User } from '../../users/entities/user.entity';

export class DriverProfile {
  userId: string;
  licenseNumber?: string;
  vehicleType?: string;
  vehiclePlate?: string;
  currentStatus?: string;
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;

  user?: User;
}
