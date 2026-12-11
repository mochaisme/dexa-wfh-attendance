import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from 'react';
import api from '../api/axios';

export interface AuthUser {
  id: number;
  email: string;
  role: 'EMPLOYEE' | 'HRD_ADMIN';
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  login: (email: string, password: string) => Promise<AuthUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem('dexa_token'),
  );
  const [user, setUser] = useState<AuthUser | null>(() => {
    const raw = localStorage.getItem('dexa_user');
    return raw ? JSON.parse(raw) : null;
  });

  useEffect(() => {
    if (token) {
      localStorage.setItem('dexa_token', token);
    } else {
      localStorage.removeItem('dexa_token');
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('dexa_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('dexa_user');
    }
  }, [user]);

  const login = async (email: string, password: string): Promise<AuthUser> => {
    const res = await api.post('/auth/login', { email, password });
    const accessToken: string = res.data.access_token;
    const loggedUser: AuthUser = res.data.user;
    setToken(accessToken);
    setUser(loggedUser);
    return loggedUser;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider');
  return ctx;
}
