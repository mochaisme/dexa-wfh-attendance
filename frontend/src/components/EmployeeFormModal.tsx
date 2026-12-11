import { useState, useEffect, type FormEvent } from 'react';
import { X } from 'lucide-react';

export interface EmployeeRecord {
  id: number;
  user_id: number;
  employee_code: string;
  full_name: string;
  department: string;
  position: string;
  phone: string | null;
  status: 'ACTIVE' | 'INACTIVE';
}

interface EmployeeFormModalProps {
  isOpen: boolean;
  editingEmployee: EmployeeRecord | null;
  onClose: () => void;
  onSubmit: (payload: any, isEdit: boolean) => Promise<void>;
}

export function EmployeeFormModal({
  isOpen,
  editingEmployee,
  onClose,
  onSubmit,
}: EmployeeFormModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [employeeCode, setEmployeeCode] = useState('');
  const [fullName, setFullName] = useState('');
  const [department, setDepartment] = useState('');
  const [position, setPosition] = useState('');
  const [phone, setPhone] = useState('');
  const [status, setStatus] = useState<'ACTIVE' | 'INACTIVE'>('ACTIVE');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (editingEmployee) {
      setEmployeeCode(editingEmployee.employee_code);
      setFullName(editingEmployee.full_name);
      setDepartment(editingEmployee.department);
      setPosition(editingEmployee.position);
      setPhone(editingEmployee.phone || '');
      setStatus(editingEmployee.status);
      setEmail('');
      setPassword('');
    } else {
      setEmail('');
      setPassword('');
      setEmployeeCode('');
      setFullName('');
      setDepartment('');
      setPosition('');
      setPhone('');
      setStatus('ACTIVE');
    }
    setErrorMsg(null);
  }, [editingEmployee, isOpen]);

  if (!isOpen) return null;

  const isEdit = Boolean(editingEmployee);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    try {
      if (isEdit && editingEmployee) {
        await onSubmit(
          {
            full_name: fullName,
            department,
            position,
            phone: phone || null,
            status,
          },
          true,
        );
      } else {
        await onSubmit(
          {
            email,
            password,
            employee_code: employeeCode,
            full_name: fullName,
            department,
            position,
            phone: phone || undefined,
            status,
          },
          false,
        );
      }
      onClose();
    } catch (err: any) {
      const msg = err?.response?.data?.message;
      setErrorMsg(
        Array.isArray(msg) ? msg.join(', ') : msg || 'Gagal menyimpan data',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-lg p-6">
        <div className="flex items-center justify-between border-b pb-3 mb-4">
          <h2 className="text-lg font-bold text-slate-800">
            {isEdit ? 'Edit Data Karyawan' : 'Tambah Karyawan Baru'}
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-sm">
          {!isEdit && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Email Login *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2"
                  placeholder="budi@dexa.com"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Password Akun *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2"
                  placeholder="Min. 6 karakter"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Kode Karyawan *
              </label>
              <input
                type="text"
                required
                disabled={isEdit}
                value={employeeCode}
                onChange={(e) => setEmployeeCode(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 disabled:bg-slate-100"
                placeholder="EMP-002"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Nama Lengkap *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full border rounded-lg px-3 py-2"
                placeholder="Budi Santoso"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Departemen *
              </label>
              <input
                type="text"
                required
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full border rounded-lg px-3 py-2"
                placeholder="IT / Engineering"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Jabatan *
              </label>
              <input
                type="text"
                required
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                className="w-full border rounded-lg px-3 py-2"
                placeholder="Fullstack Developer"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                No. Telepon
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full border rounded-lg px-3 py-2"
                placeholder="081234567890"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as 'ACTIVE' | 'INACTIVE')
                }
                className="w-full border rounded-lg px-3 py-2"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>
          </div>

          {errorMsg && (
            <p className="text-xs text-red-600 bg-red-50 p-2 rounded">
              {errorMsg}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border rounded-lg text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
