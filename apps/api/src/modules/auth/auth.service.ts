import {
  Injectable,
  UnauthorizedException,
  OnModuleInit,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { UserEntity, RoleEntity } from '../../database/entities/user.entity.js';

export interface JwtPayload {
  sub: number;
  email: string;
  role: string;
}

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    @InjectRepository(UserEntity)
    private readonly users: Repository<UserEntity>,
    @InjectRepository(RoleEntity)
    private readonly roles: Repository<RoleEntity>,
    private readonly jwt: JwtService,
  ) {}

  /** Siembra roles y usuario admin inicial la primera vez que arranca la API. */
  async onModuleInit(): Promise<void> {
    for (const role of ['admin', 'editor', 'viewer'] as const) {
      const exists = await this.roles.findOne({ where: { name: role } });
      if (!exists) await this.roles.save(this.roles.create({ name: role }));
    }
    const adminEmail = process.env.ADMIN_EMAIL ?? 'admin@daisy.local';
    const adminCount = await this.users.count({ where: { email: adminEmail } });
    if (adminCount === 0) {
      const role = await this.roles.findOne({ where: { name: 'admin' } });
      const hash = await bcrypt.hash(
        process.env.ADMIN_PASSWORD ?? 'admin123',
        10,
      );
      await this.users.save(
        this.users.create({
          email: adminEmail,
          passwordHash: hash,
          fullName: 'Administrador',
          roleId: role!.id,
        }),
      );
      console.log(`Usuario admin sembrado: ${adminEmail}`);
    }
  }

  async login(email: string, password: string): Promise<{ accessToken: string }> {
    const user = await this.users.findOne({
      where: { email },
      relations: { role: true },
    });
    if (!user || !user.isActive) throw new UnauthorizedException('Credenciales inválidas');
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw new UnauthorizedException('Credenciales inválidas');

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role.name,
    };
    return {
      accessToken: this.jwt.sign(payload, { expiresIn: '8h' }),
    };
  }

  validateUser(userId: number): Promise<UserEntity | null> {
    return this.users.findOne({
      where: { id: userId },
      relations: { role: true },
    });
  }
}