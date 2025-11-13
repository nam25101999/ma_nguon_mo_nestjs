// src/auth/auth.controller.ts
import { Controller, Post, Body, UseGuards, Request, HttpCode, HttpStatus, Get, ClassSerializerInterceptor, UseInterceptors } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { JwtRefreshGuard } from './guards/jwt-refresh.guard';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

@Controller('auth')
@UseInterceptors(ClassSerializerInterceptor) // Để @Exclude() trong entity hoạt động
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @UseGuards(LocalAuthGuard) // Kích hoạt LocalStrategy
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Request() req) {
    // req.user được trả về từ LocalStrategy.validate()
    return this.authService.login(req.user);
  }

  @UseGuards(JwtAuthGuard) // Yêu cầu Access Token
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Request() req) {
    // req.user được trả về từ JwtStrategy.validate()
    // req.user._id là ObjectId, cần convert
    const userId = req.user._id.toHexString();
    return this.authService.logout(userId);
  }

  @UseGuards(JwtRefreshGuard) // Yêu cầu Refresh Token
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Request() req) {
    // req.user được trả về từ JwtRefreshStrategy.validate()
    const userId = req.user.sub;
    const refreshToken = req.user.refreshToken;
    return this.authService.refreshToken(userId, refreshToken);
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  async forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto) {
    return this.authService.forgotPassword(forgotPasswordDto);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  async resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return this.authService.resetPassword(resetPasswordDto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  async changePassword(@Request() req, @Body() body: { oldPassword: string; newPassword: string }) {
    const userId = req.user.sub;
    return this.authService.changePassword(userId, body.oldPassword, body.newPassword);
  }
  
  // Endpoint test để lấy profile (đã có AT)
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@Request() req) {
    // req.user đã được gán bởi JwtStrategy
    // và đã loại bỏ password
    return req.user;
  }
}