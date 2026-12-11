import { useState, useEffect } from 'react';
import { Eye } from 'lucide-react';
import api from '../api/axios';
import { AttendancePhotoModal } from '../components/AttendancePhotoModal';

interface HrdAttendanceLog {
  id: number;
  employee_id: number;
  employee_code: string;
  employee_name: string;
  attendance_type: 'CHECK_IN' | 'CHECK_OUT';
  recorded_at: string;
  photo_path: string;
  notes: string | null;
}

const uploadsBase =
  import.meta.env.VITE_UPLOADS_BASE_URL || 'http://localhost:3000';

export function HrdAttendancesPage() {
  const [logs, setLogs] = useState<HrdAttendanceLog[]>([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<{
    url: string;
    name: string;
    time: string;
  } | null>(null);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      if (search.trim()) params.search = search.trim();

      const res = await api.get('/attendances', { params });
      setLogs(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">
          Monitoring Absensi Karyawan (View-Only)
        </h1>
        <p className="text-sm text-slate-500">
          Kontrol pantauan kehadiran WFH karyawan beserta bukti foto
        </p>
      </div>

      <div className="bg-white rounded-xl shadow p-4 flex flex-wrap items-end gap-3 text-sm">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Dari Tanggal
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="border rounded-lg px-3 py-1.5"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Sampai Tanggal
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="border rounded-lg px-3 py-1.5"
          />
        </div>
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Nama / Kode Karyawan
          </label>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari karyawan..."
            className="w-full border rounded-lg px-3 py-1.5"
          />
        </div>
        <button
          type="button"
          onClick={fetchLogs}
          className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-1.5 rounded-lg cursor-pointer"
        >
          Terapkan Filter
        </button>
      </div>

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm text-left border-collapse">
          <thead>
            <tr className="border-b bg-slate-50 text-slate-600 text-xs uppercase">
              <th className="py-3 px-4">Waktu Tercatat</th>
              <th className="py-3 px-4">Kode</th>
              <th className="py-3 px-4">Nama Karyawan</th>
              <th className="py-3 px-4">Tipe</th>
              <th className="py-3 px-4">Catatan</th>
              <th className="py-3 px-4">Bukti Foto</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-6 text-center text-slate-400">
                  Memuat data absensi...
                </td>
              </tr>
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-6 text-center text-slate-400">
                  Tidak ada data absensi ditemukan.
                </td>
              </tr>
            ) : (
              logs.map((log) => {
                const formattedTime = new Date(log.recorded_at).toLocaleString(
                  'id-ID',
                );
                return (
                  <tr key={log.id}>
                    <td className="py-3 px-4">{formattedTime}</td>
                    <td className="py-3 px-4 font-mono text-xs">
                      {log.employee_code}
                    </td>
                    <td className="py-3 px-4 font-medium">
                      {log.employee_name}
                    </td>
                    <td className="py-3 px-4">{log.attendance_type}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {log.notes || '-'}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() =>
                          setPreview({
                            url: `${uploadsBase}${log.photo_path}`,
                            name: log.employee_name,
                            time: formattedTime,
                          })
                        }
                        className="inline-flex items-center gap-1 text-blue-600 hover:underline text-xs cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Lihat Foto
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <AttendancePhotoModal
        photoUrl={preview?.url || null}
        employeeName={preview?.name}
        recordedAt={preview?.time}
        onClose={() => setPreview(null)}
      />
    </div>
  );
}
