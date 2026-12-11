import { useState, useEffect } from 'react';
import { Plus, Pencil, Search } from 'lucide-react';
import api from '../api/axios';
import {
  EmployeeFormModal,
  type EmployeeRecord,
} from '../components/EmployeeFormModal';

export function HrdEmployeesPage() {
  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<EmployeeRecord | null>(null);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const res = await api.get('/employees', {
        params: search.trim() ? { search: search.trim() } : undefined,
      });
      setEmployees(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchEmployees();
  };

  const handleSave = async (payload: any, isEdit: boolean) => {
    if (isEdit && editing) {
      await api.patch(`/employees/${editing.id}`, payload);
    } else {
      await api.post('/employees', payload);
    }
    await fetchEmployees();
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Master Data Karyawan (HRD)
          </h1>
          <p className="text-sm text-slate-500">
            Kelola penambahan dan pembaruan data master karyawan
          </p>
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
          className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Tambah Karyawan
        </button>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2 max-w-md">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama, kode, atau departemen..."
          className="flex-1 border rounded-lg px-3 py-2 text-sm bg-white"
        />
        <button
          type="submit"
          className="flex items-center gap-1 bg-slate-800 text-white px-4 py-2 rounded-lg text-sm cursor-pointer"
        >
          <Search className="w-4 h-4" />
          Cari
        </button>
      </form>

      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm text-left border-collapse">
          <thead>
            <tr className="border-b bg-slate-50 text-slate-600 text-xs uppercase">
              <th className="py-3 px-4">Kode</th>
              <th className="py-3 px-4">Nama Lengkap</th>
              <th className="py-3 px-4">Departemen</th>
              <th className="py-3 px-4">Jabatan</th>
              <th className="py-3 px-4">No. HP</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading ? (
              <tr>
                <td colSpan={7} className="py-6 text-center text-slate-400">
                  Memuat data...
                </td>
              </tr>
            ) : employees.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-6 text-center text-slate-400">
                  Belum ada data karyawan.
                </td>
              </tr>
            ) : (
              employees.map((emp) => (
                <tr key={emp.id}>
                  <td className="py-3 px-4 font-mono text-xs">
                    {emp.employee_code}
                  </td>
                  <td className="py-3 px-4 font-medium">{emp.full_name}</td>
                  <td className="py-3 px-4">{emp.department}</td>
                  <td className="py-3 px-4">{emp.position}</td>
                  <td className="py-3 px-4">{emp.phone || '-'}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        emp.status === 'ACTIVE'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {emp.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => {
                        setEditing(emp);
                        setModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1 text-blue-600 hover:underline text-xs cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <EmployeeFormModal
        isOpen={modalOpen}
        editingEmployee={editing}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
      />
    </div>
  );
}
