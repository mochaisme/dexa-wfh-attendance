import { useState, useEffect, type ChangeEvent } from 'react';
import { Upload, X } from 'lucide-react';

interface PhotoUploadBoxProps {
  file: File | null;
  onChange: (file: File | null) => void;
}

export function PhotoUploadBox({ file, onChange }: PhotoUploadBoxProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
    }
  }, [file]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null;
    setError(null);

    if (!selected) {
      setPreviewUrl(null);
      onChange(null);
      return;
    }

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(selected.type)) {
      setError('Hanya mendukung format JPG, JPEG, PNG, atau WEBP');
      return;
    }

    if (selected.size > 5 * 1024 * 1024) {
      setError('Ukuran file maksimal 5MB');
      return;
    }

    onChange(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  };

  const clearFile = () => {
    setPreviewUrl(null);
    setError(null);
    onChange(null);
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-700">
        Foto Bukti WFH <span className="text-red-500">*</span>
      </label>

      {!previewUrl ? (
        <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-lg p-6 cursor-pointer bg-slate-50 transition">
          <Upload className="w-7 h-7 text-slate-500 mb-2" />
          <span className="text-sm text-slate-600 font-medium">
            Klik untuk pilih foto bukti kerja dari rumah
          </span>
          <span className="text-xs text-slate-400 mt-1">
            JPG, PNG, WEBP (Maks. 5MB)
          </span>
          <input
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      ) : (
        <div className="relative inline-block border rounded-lg overflow-hidden bg-slate-100">
          <img
            src={previewUrl}
            alt="Preview Bukti WFH"
            className="max-h-56 object-contain"
          />
          <button
            type="button"
            onClick={clearFile}
            className="absolute top-2 right-2 bg-red-600 text-white p-1 rounded-full shadow hover:bg-red-700 cursor-pointer"
            title="Hapus foto"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
