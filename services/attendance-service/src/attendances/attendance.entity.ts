import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';

export enum AttendanceType {
  CHECK_IN = 'CHECK_IN',
  CHECK_OUT = 'CHECK_OUT',
}

@Entity('attendances')
@Index('idx_employee_date', ['employee_id', 'recorded_at'])
export class Attendance {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  employee_id: number;

  @Column({ type: 'varchar', length: 30 })
  employee_code: string;

  @Column({ type: 'varchar', length: 150 })
  employee_name: string;

  @Column({ type: 'enum', enum: AttendanceType })
  attendance_type: AttendanceType;

  @Column({ type: 'datetime' })
  recorded_at: Date;

  @Column({ type: 'varchar', length: 255 })
  photo_path: string;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @CreateDateColumn()
  created_at: Date;
}
