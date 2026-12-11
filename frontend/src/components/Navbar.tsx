import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Users, ClipboardList, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="bg-slate-900 text-white px-6 py-3 flex items-center justify-between shadow">
      <div className="flex items-center gap-6">
        <span className="font-bold text-lg tracking-wide">
          DEXA WFH & HR MONITOR
        </span>

        {user.role === 'EMPLOYEE' && (
          <Link
            to="/attendance"
            className="flex items-center gap-1.5 text-sm text-slate-200 hover:text-white"
          >
            <Clock className="w-4 h-4" />
            Absensi WFH
          </Link>
        )}

        {user.role === 'HRD_ADMIN' && (
          <>
            <Link
              to="/hrd/employees"
              className="flex items-center gap-1.5 text-sm text-slate-200 hover:text-white"
            >
              <Users className="w-4 h-4" />
              Master Karyawan
            </Link>
            <Link
              to="/hrd/attendances"
              className="flex items-center gap-1.5 text-sm text-slate-200 hover:text-white"
            >
              <ClipboardList className="w-4 h-4" />
              Monitoring Absensi
            </Link>
          </>
        )}
      </div>

      <div className="flex items-center gap-4">
        <div className="text-right text-xs">
          <div className="font-medium">{user.email}</div>
          <div className="text-emerald-400">{user.role}</div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-medium px-3 py-1.5 rounded cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Logout
        </button>
      </div>
    </nav>
  );
}
