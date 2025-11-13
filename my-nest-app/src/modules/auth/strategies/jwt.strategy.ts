import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UserService } from '../../user/user.service';
import { Role } from '../../../common/enums/role.enum';
import { ObjectId } from 'mongodb';

interface JwtPayload {
  sub: string;
  email: string;
  role: Role;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private readonly configService: ConfigService,
    private readonly userService: UserService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey:
        configService.get<string>('JWT_ACCESS_SECRET') || 'access-secret',
    });
  }

  async validate(payload: JwtPayload) {
    // ✅ Kiểm tra ID có hợp lệ hay không
    if (!ObjectId.isValid(payload.sub)) {
      throw new UnauthorizedException('Invalid user ID format');
    }

    const user = await this.userService.findOneById(payload.sub);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // ✅ Bỏ qua các trường nhạy cảm
    const {
      password,
      hashedRefreshToken,
      resetPasswordToken,
      resetPasswordExpires,
      ...safeUser
    } = user;

    return safeUser;
  }
}
