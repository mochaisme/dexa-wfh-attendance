import {
  ConflictException,
  Injectable,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from '../users/user.entity';
import { LoginDto } from './dto/login.dto';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async onModuleInit() {
    await this.seedDefaultUsers();
  }

  private async seedDefaultUsers() {
    const hrdEmail = 'hrd@dexa.com';
    const existingHrd = await this.userRepo.findOne({ where: { email: hrdEmail } });
    if (!existingHrd) {
      await this.userRepo.save(
        this.userRepo.create({
          email: hrdEmail,
          password_hash: await bcrypt.hash('Admin123!', 10),
          role: UserRole.HRD_ADMIN,
          is_active: true,
        }),
      );
    }

    const empEmail = 'karyawan@dexa.com';
    const existingEmp = await this.userRepo.findOne({ where: { email: empEmail } });
    if (!existingEmp) {
      await this.userRepo.save(
        this.userRepo.create({
          email: empEmail,
          password_hash: await bcrypt.hash('User123!', 10),
          role: UserRole.EMPLOYEE,
          is_active: true,
        }),
      );
    }
  }

  async login(dto: LoginDto) {
    const user = await this.userRepo.findOne({ where: { email: dto.email } });
    if (!user || !user.is_active) {
      throw new UnauthorizedException('Email atau password salah / akun tidak aktif');
    }

    const valid = await bcrypt.compare(dto.password, user.password_hash);
    if (!valid) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const payload = { sub: user.id, email: user.email, role: user.role };
    return {
      access_token: await this.jwtService.signAsync(payload),
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    };
  }

  async createUser(dto: CreateUserDto) {
    const exists = await this.userRepo.findOne({ where: { email: dto.email } });
    if (exists) {
      throw new ConflictException('Email sudah terdaftar');
    }

    const saved = await this.userRepo.save(
      this.userRepo.create({
        email: dto.email,
        password_hash: await bcrypt.hash(dto.password, 10),
        role: dto.role ?? UserRole.EMPLOYEE,
        is_active: true,
      }),
    );

    return {
      id: saved.id,
      email: saved.email,
      role: saved.role,
      is_active: saved.is_active,
    };
  }
}
