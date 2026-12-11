import {
  BadGatewayException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import axios from 'axios';
import { Employee, EmployeeStatus } from './employee.entity';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';

@Injectable()
export class EmployeesService {
  constructor(
    @InjectRepository(Employee)
    private readonly empRepo: Repository<Employee>,
    private readonly configService: ConfigService,
  ) {}

  async findAll(search?: string, status?: EmployeeStatus) {
    const qb = this.empRepo.createQueryBuilder('emp').orderBy('emp.id', 'DESC');

    if (search) {
      qb.andWhere(
        '(emp.full_name LIKE :search OR emp.employee_code LIKE :search OR emp.department LIKE :search)',
        { search: `%${search}%` },
      );
    }

    if (status) {
      qb.andWhere('emp.status = :status', { status });
    }

    return qb.getMany();
  }

  async findByUserId(userId: number) {
    const emp = await this.empRepo.findOne({ where: { user_id: userId } });
    if (!emp) {
      throw new NotFoundException('Data profil karyawan tidak ditemukan');
    }
    return emp;
  }

  async findById(id: number) {
    const emp = await this.empRepo.findOne({ where: { id } });
    if (!emp) {
      throw new NotFoundException('Karyawan tidak ditemukan');
    }
    return emp;
  }

  async create(dto: CreateEmployeeDto) {
    const codeExists = await this.empRepo.findOne({
      where: { employee_code: dto.employee_code },
    });
    if (codeExists) {
      throw new ConflictException('Kode karyawan sudah digunakan');
    }

    const authUrl =
      this.configService.get<string>('AUTH_SERVICE_URL') ||
      'http://localhost:3001';

    let createdUserId: number;
    try {
      const res = await axios.post(`${authUrl}/auth/users`, {
        email: dto.email,
        password: dto.password,
        role: 'EMPLOYEE',
      });
      createdUserId = res.data.id;
    } catch (err: any) {
      if (err?.response?.status === 409) {
        throw new ConflictException('Email sudah terdaftar pada sistem auth');
      }
      throw new BadGatewayException('Gagal membuat akun user di auth-service');
    }

    try {
      const employee = this.empRepo.create({
        user_id: createdUserId,
        employee_code: dto.employee_code,
        full_name: dto.full_name,
        department: dto.department,
        position: dto.position,
        phone: dto.phone ?? null,
        status: dto.status ?? EmployeeStatus.ACTIVE,
      });
      return await this.empRepo.save(employee);
    } catch (err) {
      throw new ConflictException('Gagal menyimpan data karyawan');
    }
  }

  async update(id: number, dto: UpdateEmployeeDto) {
    const emp = await this.findById(id);

    if (dto.full_name !== undefined) emp.full_name = dto.full_name;
    if (dto.department !== undefined) emp.department = dto.department;
    if (dto.position !== undefined) emp.position = dto.position;
    if (dto.phone !== undefined) emp.phone = dto.phone;
    if (dto.status !== undefined) emp.status = dto.status;

    return this.empRepo.save(emp);
  }
}
