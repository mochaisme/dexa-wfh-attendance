import { useState, useEffect, type FormEvent } from 'react';
import { Clock, CheckCircle2 } from 'lucide-react';
import api from '../api/axios';
import { PhotoUploadBox } from '../components/PhotoUploadBox';
import { AttendancePhotoModal } from '../components/AttendancePhotoModal';

interface AttendanceItem {
  id: number;
  attendance_type: 'CHECK_IN' | 'CHECK_OUT';
  recorded_at: string;
  photo_path: string;
  notes: string | null;
}

const uploadsBase =
  import.meta.env.VITE_UPLOADS_BASE_URL || 'http://localhost:3000';

export function EmployeeAttendancePage() {
  const [now, setNow] = useState(new Date());
  const [attendanceType, setAttendanceType] = useState<'CHECK_IN' | 'CHECK_OUT'>(
    'CHECK_IN',
  );
  const [notes, setNotes] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [history, setHistory] = useState<AttendanceItem[]>([]);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const loadHistory = async () => {
    try {
      const res = await api.get('/attendances/me');
      setHistory(res.data);
    } catch {
      // Abaikan jika profil belum terdaftar
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!photo) {
      setErrorMsg('Silakan upload foto bukti WFH terlebih dahulu.');
      return;
    }

    const formData = new FormData();
    formData.append('attendance_type', attendanceType);
    formData.append('photo', photo);
    if (notes.trim()) {
      formData.append('notes', notes.trim());
    }

    setSubmitting(true);
    try {
      await api.post('/attendances', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSuccessMsg('Absensi WFH berhasil direkam beserta foto bukti.');
      setNotes('');
      setPhoto(null);
      await loadHistory();
    } catch (err: any) {
      const msg = err?.response?.data?.message;
      setErrorMsg(
        Array.isArray(msg) ? msg.join(', ') : msg || 'Gagal mengirim absensi',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <div className="bg-white rounded-xl shadow p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Absensi WFH Karyawan</h1>
          <p className="text-sm text-slate-500">
            Tanggal & waktu dicatat otomatis saat submit beserta foto bukti kerja
          </p>
        </div>
        <div className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2.5 rounded-lg text-sm font-mono">
          <Clock className="w-4 h-4 text-emerald-400" />
          <span>{now.toLocaleString('id-ID')}</span>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow p-6 space-y-4 text-sm"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-medium text-slate-700 mb-1">
              Tipe Absensi
            </label>
            <select
              value={attendanceType}
              onChange={(e) =>
                setAttendanceType(e.target.value as 'CHECK_IN' | 'CHECK_OUT')
              }
              className="w-full border rounded-lg px-3 py-2"
            >
              <option value="CHECK_IN">CHECK IN (Mulai WFH)</option>
              <option value="CHECK_OUT">CHECK OUT (Selesai WFH)</option>
            </select>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">
              Catatan Pekerjaan (Opsional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Mengerjakan modul API & unit test"
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>
        </div>

        <PhotoUploadBox
          key={photo ? photo.name : 'empty'}
          file={photo}
          onChange={setPhoto}
        />

        {errorMsg && (
          <div className="text-xs text-red-600 bg-red-50 p-3 rounded-lg">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 p-3 rounded-lg">
            <CheckCircle2 className="w-4 h-4" />
            <span>{successMsg}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-5 py-2.5 rounded-lg disabled:opacity-50 cursor-pointer"
        >
          {submitting ? 'Mengirim...' : 'Submit Absensi WFH'}
        </button>
      </form>

      <div className="bg-white rounded-xl shadow p-6 space-y-3">
        <h2 className="text-base font-bold text-slate-800">Riwayat Absensi Saya</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b text-slate-500 text-xs uppercase">
                <th className="py-2.5 px-3">Waktu Tercatat</th>
                <th className="py-2.5 px-3">Tipe</th>
                <th className="py-2.5 px-3">Catatan</th>
                <th className="py-2.5 px-3">Foto Bukti</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {history.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-4 text-center text-slate-400">
                    Belum ada riwayat absensi.
                  </td>
                </tr>
              ) : (
                history.map((item) => {
                  const fullPhotoUrl = `${uploadsBase}${item.photo_path}`;
                  return (
                    <tr key={item.id}>
                      <td className="py-2.5 px-3">
                        {new Date(item.recorded_at).toLocaleString('id-ID')}
                      </td>
                      <td className="py-2.5 px-3 font-medium">
                        {item.attendance_type}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">
                        {item.notes || '-'}
                      </td>
                      <td className="py-2.5 px-3">
                        <button
                          type="button"
                          onClick={() => setSelectedPhoto(fullPhotoUrl)}
                          className="text-blue-600 hover:underline text-xs cursor-pointer"
                        >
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
      </div>

      <AttendancePhotoModal
        photoUrl={selectedPhoto}
        onClose={() => setSelectedPhoto(null)}
      />
    </div>
  );
}
