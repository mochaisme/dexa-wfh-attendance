import { X } from 'lucide-react';

interface AttendancePhotoModalProps {
  photoUrl: string | null;
  employeeName?: string;
  recordedAt?: string;
  onClose: () => void;
}

export function AttendancePhotoModal({
  photoUrl,
  employeeName,
  recordedAt,
  onClose,
}: AttendancePhotoModalProps) {
  if (!photoUrl) return null;

  return (
    <div
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-xl max-w-2xl w-full p-4 space-y-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b pb-2">
          <div>
            <h3 className="font-bold text-slate-800">
              Bukti WFH — {employeeName || 'Karyawan'}
            </h3>
            {recordedAt && (
              <p className="text-xs text-slate-500">Waktu tercatat: {recordedAt}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex justify-center bg-slate-100 rounded-lg p-2">
          <img
            src={photoUrl}
            alt="Bukti Absensi WFH"
            className="max-h-[70vh] object-contain rounded"
          />
        </div>
      </div>
    </div>
  );
}
