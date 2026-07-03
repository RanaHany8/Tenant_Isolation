import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    if (!user) {
      return false;
    }

    const userRoleNames: string[] = (user.roles || []).map((userRole: any) => {
      if (typeof userRole === 'string') {
        return userRole;
      }
      if (userRole && userRole.role && typeof userRole.role.name === 'string') {
        return userRole.role.name;
      }
      if (userRole && typeof userRole.name === 'string') {
        return userRole.name;
      }
      return '';
    });

    return requiredRoles.some((role) => userRoleNames.includes(role));
  }
}
