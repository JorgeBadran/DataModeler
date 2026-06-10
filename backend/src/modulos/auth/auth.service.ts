import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';
import { RefreshTokenRepository } from './refresh-token.repository';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ConflictException, UnauthorizedException } from '../../common/exceptions';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private config: ConfigService,
    private rtRepo: RefreshTokenRepository,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) throw new ConflictException('El correo electrónico ya está en uso', { email: dto.email });
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.usersService.create({ name: dto.name, email: dto.email, passwordHash });
    return this.issueTokens(user.id, user.correo);
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) throw new UnauthorizedException('Credenciales inválidas');
    const valid = await bcrypt.compare(dto.password, user.hashContrasena);
    if (!valid) throw new UnauthorizedException('Credenciales inválidas');
    return this.issueTokens(user.id, user.correo);
  }

  async refresh(token: string) {
    const rt = await this.rtRepo.findToken(token);
    if (!rt || rt.expiresAt < new Date()) throw new UnauthorizedException('Token de actualización inválido o expirado');
    await this.rtRepo.deleteTokenById(rt.id);
    return this.issueTokens(rt.user.id, rt.user.correo);
  }

  async logout(token: string) {
    await this.rtRepo.deleteToken(token);
  }

  private async issueTokens(userId: string, email: string) {
    const payload = { sub: userId, email };

    const accessToken = this.jwtService.sign(payload, {
      secret: this.config.getOrThrow<string>('JWT_SECRET'),
      expiresIn: this.config.get('JWT_EXPIRES_IN'),
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
      expiresIn: this.config.get('JWT_REFRESH_EXPIRES_IN'),
    });

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 3);
    await this.rtRepo.saveToken({ token: refreshToken, userId, expiresAt });

    return { accessToken, refreshToken };
  }
}
