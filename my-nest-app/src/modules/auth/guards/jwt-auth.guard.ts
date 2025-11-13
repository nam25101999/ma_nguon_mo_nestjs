import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
// Tên 'jwt' khớp với tên của JwtStrategy
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}