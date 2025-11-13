import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
// Tên 'jwt-refresh' khớp với tên của JwtRefreshStrategy
@Injectable()
export class JwtRefreshGuard extends AuthGuard('jwt-refresh') {}