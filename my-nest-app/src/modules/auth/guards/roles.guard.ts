import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '../../../common/enums/role.enum';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Lấy danh sách roles yêu cầu từ @Roles(...) decorator
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // Nếu không có @Roles decorator (public) -> cho qua
    if (!requiredRoles) {
      return true;
    }

    // Lấy user object từ request (đã được gán bởi JwtAuthGuard)
    const { user } = context.switchToHttp().getRequest();
    
    // Nếu không có user (ví dụ: quên @UseGuards(JwtAuthGuard)) -> cấm
    if (!user) {
      return false;
    }
    
    // So sánh role của user với các roles yêu cầu
    return requiredRoles.some((role) => user.role === role);
  }
}