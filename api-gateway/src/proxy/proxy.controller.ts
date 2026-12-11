import {
  All,
  Controller,
  Get,
  Param,
  Req,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import axios from 'axios';
import FormData = require('form-data');

@Controller()
export class ProxyController {
  private readonly authUrl: string;
  private readonly employeeUrl: string;
  private readonly attendanceUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.authUrl =
      this.configService.get<string>('AUTH_SERVICE_URL') ||
      'http://localhost:3001';
    this.employeeUrl =
      this.configService.get<string>('EMPLOYEE_SERVICE_URL') ||
      'http://localhost:3002';
    this.attendanceUrl =
      this.configService.get<string>('ATTENDANCE_SERVICE_URL') ||
      'http://localhost:3003';
  }

  private async forwardRequest(
    targetBaseUrl: string,
    path: string,
    req: Request,
    res: Response,
    file?: Express.Multer.File,
  ) {
    const queryString = req.url.includes('?')
      ? req.url.slice(req.url.indexOf('?'))
      : '';
    const targetUrl = `${targetBaseUrl}${path}${queryString}`;

    const headers: Record<string, any> = {};
    if (req.headers['authorization']) {
      headers['Authorization'] = req.headers['authorization'];
    }

    let data: any = undefined;
    if (file) {
      const form = new FormData();
      form.append('photo', file.buffer, {
        filename: file.originalname,
        contentType: file.mimetype,
      });
      if (req.body) {
        for (const [key, val] of Object.entries(req.body)) {
          if (val !== undefined && val !== null) {
            form.append(key, String(val));
          }
        }
      }
      data = form;
      Object.assign(headers, form.getHeaders());
    } else if (!['GET', 'HEAD'].includes(req.method.toUpperCase())) {
      data = req.body;
      headers['Content-Type'] = 'application/json';
    }

    try {
      const response = await axios({
        method: req.method as any,
        url: targetUrl,
        data,
        headers,
        maxBodyLength: Infinity,
        maxContentLength: Infinity,
      });
      return res.status(response.status).json(response.data);
    } catch (err: any) {
      const status = err?.response?.status || 502;
      const payload = err?.response?.data || {
        message: 'Bad Gateway ke microservice tujuan',
      };
      return res.status(status).json(payload);
    }
  }

  // Auth routes
  @All('api/auth/*')
  @UseInterceptors(FileInterceptor('photo'))
  proxyAuth(
    @Req() req: Request,
    @Res() res: Response,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const subPath = req.path.replace(/^\/api/, '');
    return this.forwardRequest(this.authUrl, subPath, req, res, file);
  }

  // Employee routes
  @All('api/employees')
  @UseInterceptors(FileInterceptor('photo'))
  proxyEmployeesRoot(
    @Req() req: Request,
    @Res() res: Response,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.forwardRequest(this.employeeUrl, '/employees', req, res, file);
  }

  @All('api/employees/*')
  @UseInterceptors(FileInterceptor('photo'))
  proxyEmployeesSub(
    @Req() req: Request,
    @Res() res: Response,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const subPath = req.path.replace(/^\/api/, '');
    return this.forwardRequest(this.employeeUrl, subPath, req, res, file);
  }

  // Attendance routes
  @All('api/attendances')
  @UseInterceptors(FileInterceptor('photo'))
  proxyAttendancesRoot(
    @Req() req: Request,
    @Res() res: Response,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.forwardRequest(
      this.attendanceUrl,
      '/attendances',
      req,
      res,
      file,
    );
  }

  @All('api/attendances/*')
  @UseInterceptors(FileInterceptor('photo'))
  proxyAttendancesSub(
    @Req() req: Request,
    @Res() res: Response,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const subPath = req.path.replace(/^\/api/, '');
    return this.forwardRequest(this.attendanceUrl, subPath, req, res, file);
  }

  // Static uploaded photos proxy
  @Get('uploads/attendance/:filename')
  async proxyUploadFile(
    @Param('filename') filename: string,
    @Res() res: Response,
  ) {
    try {
      const response = await axios.get(
        `${this.attendanceUrl}/uploads/attendance/${filename}`,
        { responseType: 'stream' },
      );
      const contentType = response.headers['content-type'];
      if (typeof contentType === 'string') {
        res.setHeader('Content-Type', contentType);
      }
      response.data.pipe(res);
    } catch {
      return res.status(404).json({ message: 'Foto tidak ditemukan' });
    }
  }
}
