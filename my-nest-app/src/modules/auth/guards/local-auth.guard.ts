import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
// Tên 'local' khớp với tên của LocalStrategy
@Injectable()
export class LocalAuthGuard extends AuthGuard('local') {}