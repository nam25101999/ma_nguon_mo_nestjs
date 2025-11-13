import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor(private readonly configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_REFRESH_SECRET') || 'refresh-secret',
      passReqToCallback: true, // Cho phép nhận req trong validate
    });
  }

  async validate(req: Request, payload: any) {
    // Lấy refresh token từ header Authorization
    const authHeader = req.get('authorization');
    if (!authHeader) {
      throw new UnauthorizedException('Missing Authorization header');
    }

    const refreshToken = authHeader.replace('Bearer', '').trim();
    if (!refreshToken) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Trả về payload (thông tin người dùng + refreshToken)
    return {
      ...payload,
      refreshToken,
    };
  }
}
