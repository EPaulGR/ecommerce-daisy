import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import {
  IsEmail,
  IsString,
  MinLength,
} from 'class-validator';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { AuthService } from './auth.service.js';

export class LoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(6)
  password!: string;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto.email, dto.password);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async me(@Req() req: { user: { email: string; role: string } }) {
    const user = await this.auth.validateUser(
      Number((req.user as { sub?: number }).sub ?? 0),
    );
    return {
      id: user?.id,
      email: req.user.email,
      role: req.user.role,
      fullName: user?.fullName,
    };
  }
}