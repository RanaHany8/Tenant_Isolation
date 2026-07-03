import { UserRole } from './user-role.entity';

export class Role {
  id: number;
  name: string;
  createdAt: Date;
  updatedAt: Date;

  users?: UserRole[];
}
