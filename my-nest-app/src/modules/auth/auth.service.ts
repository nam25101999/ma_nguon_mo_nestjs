import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
  BadRequestException,
  InternalServerErrorException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UserService } from '../user/user.service';
import { RegisterDto } from './dto/register.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { Role } from 'src/common/enums/role.enum';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { ObjectId } from 'mongodb';

export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  // =========================================================
  // 🟢 XÁC THỰC NGƯỜI DÙNG
  // =========================================================
  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.userService.findOneByEmail(email);
    if (!user) return null;

    const isMatch = await bcrypt.compare(pass, user.password);
    if (!isMatch) return null;

    const { password, ...result } = user;
    return result;
  }

  // =========================================================
  // 🟢 ĐĂNG NHẬP
  // =========================================================
  async login(user: any): Promise<Tokens> {
    const userId =
      user._id instanceof ObjectId
        ? user._id.toHexString()
        : user.id?.toString() || user._id;

    const tokens = await this.getTokens(userId, user.email, user.role);
    await this.userService.setRefreshToken(userId, tokens.refreshToken);
    return tokens;
  }

  // =========================================================
  // 🟢 ĐĂNG KÝ
  // =========================================================
  async register(registerDto: RegisterDto): Promise<any> {
    const exist = await this.userService.findOneByEmail(registerDto.email);
    if (exist) throw new ConflictException('Email already registered');

    const newUser = {
      ...registerDto,
      role: Role.Student,
    };

    const user = await this.userService.create(newUser);
    const { password, hashedRefreshToken, ...result } = user;
    return result;
  }

  // =========================================================
  // 🟢 ĐĂNG XUẤT
  // =========================================================
  async logout(userId: string): Promise<{ message: string }> {
    await this.userService.removeRefreshToken(userId);
    return { message: 'Logout successful' };
  }

  // =========================================================
  // 🟢 LÀM MỚI TOKEN
  // =========================================================
  async refreshToken(userId: string, rt: string): Promise<Tokens> {
    const user = await this.userService.findOneById(userId);
    if (!user || !user.hashedRefreshToken) {
      throw new ForbiddenException('Access denied: no refresh token found');
    }

    const isValid = await bcrypt.compare(rt, user.hashedRefreshToken);
    if (!isValid) throw new ForbiddenException('Invalid refresh token');

    const tokens = await this.getTokens(userId, user.email, user.role);
    await this.userService.setRefreshToken(userId, tokens.refreshToken);
    return tokens;
  }

  // =========================================================
  // 🟢 QUÊN MẬT KHẨU
  // =========================================================
  async forgotPassword(
    forgotPasswordDto: ForgotPasswordDto,
  ): Promise<{ message: string }> {
    const user = await this.userService.findOneByEmail(forgotPasswordDto.email);
    if (!user) {
      console.warn(`Forgot password for non-existent email: ${forgotPasswordDto.email}`);
      return { message: 'If your email is registered, you will receive a reset link.' };
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    const expiresInMinutes =
      this.configService.get<number>('PASSWORD_RESET_EXPIRATION_MINUTES') || 15;

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + expiresInMinutes * 60 * 1000);

    await this.userService.save(user);
    console.log(`🔑 RESET TOKEN (raw): ${resetToken}`);
    return { message: 'If your email is registered, you will receive a reset link.' };
  }

  // =========================================================
  // 🟢 ĐẶT LẠI MẬT KHẨU
  // =========================================================
  async resetPassword(resetPasswordDto: ResetPasswordDto): Promise<{ message: string }> {
    const { token, password } = resetPasswordDto;
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await this.userService.findByResetToken(hashedToken);

    if (!user) throw new BadRequestException('Reset token is invalid or expired.');

    user.password = await bcrypt.hash(password, 10);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await this.userService.save(user);
    return { message: 'Password has been reset successfully.' };
  }

  // =========================================================
  // 🟢 🔄 ĐỔI MẬT KHẨU (Người dùng đã đăng nhập)
  // =========================================================
  async changePassword(
    userId: string,
    oldPassword: string,
    newPassword: string,
  ): Promise<{ message: string }> {
    const user = await this.userService.findOneById(userId);
    if (!user) throw new UnauthorizedException('User not found.');

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) throw new BadRequestException('Mật khẩu cũ không chính xác.');

    if (oldPassword === newPassword)
      throw new BadRequestException('Mật khẩu mới không được trùng mật khẩu cũ.');

    user.password = await bcrypt.hash(newPassword, 10);
    await this.userService.save(user);

    return { message: 'Đổi mật khẩu thành công!' };
  }

  // =========================================================
  // 🔐 PRIVATE: Sinh access + refresh token
  // =========================================================
  private async getTokens(userId: string, email: string, role: Role): Promise<Tokens> {
    const payload = { sub: userId, email, role };

    const accessSecret = this.configService.get<string>('JWT_ACCESS_SECRET') || 'access-secret';
    const refreshSecret = this.configService.get<string>('JWT_REFRESH_SECRET') || 'refresh-secret';

    const accessExp: string = this.configService.get<string>('JWT_ACCESS_EXPIRATION') || '15m';
    const refreshExp: string = this.configService.get<string>('JWT_REFRESH_EXPIRATION') || '7d';

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, { secret: accessSecret, expiresIn: accessExp as any }),
      this.jwtService.signAsync(payload, { secret: refreshSecret, expiresIn: refreshExp as any }),
    ]);

    return { accessToken, refreshToken };
  }
}
