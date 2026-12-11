# Dexa WFH Attendance & HR Monitoring System

Aplikasi full-stack absensi Work From Home (WFH) karyawan dan monitoring HRD berbasis arsitektur microservices (**NestJS** + **MySQL** + **API Gateway**) dengan frontend **React (Vite + TypeScript)**.

## Arsitektur & Layanan

- **Frontend (`:5173`)**: React + TypeScript untuk autentikasi, absensi WFH & riwayat karyawan, manajemen master karyawan HRD, serta monitoring absensi *view-only*.
- **API Gateway (`:3000`)**: Entry point tunggal (`/api/*` dan `/uploads/*`) dengan penanganan CORS serta penerusan request JSON & `multipart/form-data`.
- **Auth Service (`:3001`)**: Autentikasi JWT, otorisasi role (`EMPLOYEE`, `HRD_ADMIN`), pembuatan akun internal, dan seeding akun default.
- **Employee Service (`:3002`)**: Manajemen master data karyawan (tambah, cari, ubah, status aktif/nonaktif) dan endpoint profil `/employees/me`.
- **Attendance Service (`:3003`)**: Pencatatan absensi WFH (`CHECK_IN` / `CHECK_OUT`), timestamp server, validasi & penyimpanan foto bukti WFH, riwayat pribadi karyawan, serta rekap *view-only* HRD.
- **MySQL (`:3306`)**: Terpisah ke tiga database domain:
  - `dexa_auth_db`
  - `dexa_employee_db`
  - `dexa_attendance_db`

## Cara Menjalankan dengan Docker Compose

1. Pastikan Docker Desktop aktif dan port `3000–3003`, `3306`, serta `5173` tersedia.
2. Dari root folder proyek, jalankan:

```bash
docker compose up --build -d
