import { IsEnum, IsOptional, IsString } from 'class-validator';
import { AttendanceType } from '../attendance.entity';

export class CreateAttendanceDto {
  @IsEnum(AttendanceType)
  attendance_type: AttendanceType;

  @IsOptional()
  @IsString()
  notes?: string;
}
