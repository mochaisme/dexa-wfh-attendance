import {
  BadGatewayException,
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import axios from 'axios';
import { Attendance } from './attendance.entity';
import { CreateAttendanceDto } from './dto/create-attendance.dto';

@Injectable()
export class AttendancesService {
  constructor(
    @InjectRepository(Attendance)
    private readonly attendanceRepo: Repository<Attendance>,
    private readonly configService: ConfigService,
  ) {}

  private async fetchEmployeeProfile(authHeader: string) {
    const empUrl =
      this.configService.get<string>('EMPLOYEE_SERVICE_URL') ||
      'http://localhost:3002';

    try {
      const res = await axios.get(`${empUrl}/employees/me`, {
        headers: { Authorization: authHeader },
      });
      return res.data;
    } catch {
      throw new BadGatewayException(
        'Gagal mengambil profil karyawan dari employee-service',
      );
    }
  }

  async createAttendance(
    authHeader: string,
    dto: CreateAttendanceDto,
    file?: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('Foto bukti WFH wajib diupload');
    }

    const profile = await this.fetchEmployeeProfile(authHeader);

    const record = this.attendanceRepo.create({
      employee_id: profile.id,
      employee_code: profile.employee_code,
      employee_name: profile.full_name,
      attendance_type: dto.attendance_type,
      recorded_at: new Date(),
      photo_path: `/uploads/attendance/${file.filename}`,
      notes: dto.notes ?? null,
    });

    return this.attendanceRepo.save(record);
  }

  async findMyAttendances(authHeader: string) {
    const profile = await this.fetchEmployeeProfile(authHeader);
    return this.attendanceRepo.find({
      where: { employee_id: profile.id },
      order: { recorded_at: 'DESC' },
    });
  }

  async findAllForHrd(filters?: {
    startDate?: string;
    endDate?: string;
    employeeId?: number;
    search?: string;
  }) {
    const qb = this.attendanceRepo
      .createQueryBuilder('att')
      .orderBy('att.recorded_at', 'DESC');

    if (filters?.employeeId) {
      qb.andWhere('att.employee_id = :employeeId', {
        employeeId: filters.employeeId,
      });
    }

    if (filters?.search) {
      qb.andWhere(
        '(att.employee_name LIKE :search OR att.employee_code LIKE :search)',
        { search: `%${filters.search}%` },
      );
    }

    if (filters?.startDate) {
      qb.andWhere('att.recorded_at >= :startDate', {
        startDate: `${filters.startDate} 00:00:00`,
      });
    }

    if (filters?.endDate) {
      qb.andWhere('att.recorded_at <= :endDate', {
        endDate: `${filters.endDate} 23:59:59`,
      });
    }

    return qb.getMany();
  }
}
