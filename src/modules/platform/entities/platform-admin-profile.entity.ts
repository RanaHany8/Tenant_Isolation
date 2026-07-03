import { User } from '../../users/entities/user.entity';

export class PlatformAdminProfile {
  userId: string;
  createdAt: Date;
  updatedAt: Date;

  user?: User;
}
