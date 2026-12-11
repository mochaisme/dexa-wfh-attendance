import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Navbar } from './components/Navbar';
import { LoginPage } from './pages/LoginPage';
import { EmployeeAttendancePage } from './pages/EmployeeAttendancePage';
import { HrdEmployeesPage } from './pages/HrdEmployeesPage';
import { HrdAttendancesPage } from './pages/HrdAttendancesPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-slate-100">
          <Navbar />
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/attendance"
              element={
                <ProtectedRoute allowedRole="EMPLOYEE">
                  <EmployeeAttendancePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hrd/employees"
              element={
                <ProtectedRoute allowedRole="HRD_ADMIN">
                  <HrdEmployeesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/hrd/attendances"
              element={
                <ProtectedRoute allowedRole="HRD_ADMIN">
                  <HrdAttendancesPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
