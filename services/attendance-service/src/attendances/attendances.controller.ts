import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  ParseIntPipe,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { AttendancesService } from './attendances.service';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';

const uploadDir = join(process.cwd(), 'uploads', 'attendance');
if (!existsSync(uploadDir)) {
  mkdirSync(uploadDir, { recursive: true });
}

const allowedMimeTypes = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
];

@Controller('attendances')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AttendancesController {
  constructor(private readonly attendancesService: AttendancesService) {}

  @Post()
  @Roles('EMPLOYEE')
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: diskStorage({
        destination: (_req, _file, cb) => cb(null, uploadDir),
        filename: (_req, file, cb) => {
          const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}${extname(
            file.originalname,
          ).toLowerCase()}`;
          cb(null, unique);
        },
      }),
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
      fileFilter: (_req, file, cb) => {
        if (!allowedMimeTypes.includes(file.mimetype)) {
          return cb(
            new BadRequestException(
              'Format foto harus JPG, JPEG, PNG, atau WEBP',
            ),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  create(
    @Headers('authorization') authHeader: string,
    @Body() dto: CreateAttendanceDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.attendancesService.createAttendance(authHeader, dto, file);
  }

  @Get('me')
  @Roles('EMPLOYEE')
  findMine(@Headers('authorization') authHeader: string) {
    return this.attendancesService.findMyAttendances(authHeader);
  }

  @Get()
  @Roles('HRD_ADMIN')
  findAll(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('employeeId', new ParseIntPipe({ optional: true }))
    employeeId?: number,
    @Query('search') search?: string,
  ) {
    return this.attendancesService.findAllForHrd({
      startDate,
      endDate,
      employeeId,
      search,
    });
  }
}
