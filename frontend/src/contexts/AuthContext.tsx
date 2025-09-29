import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { api } from "../services/api";

interface Admin {
  id: string;
  username: string;
  role: string;
  permissions: {
    canViewReports: boolean;
    canEditReports: boolean;
    canDeleteReports: boolean;
    canManageAdmins: boolean;
  };
}

interface AuthContextType {
  admin: Admin | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [loading, setLoading] = useState(true);

  const isAuthenticated = !!admin;

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (token) {
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      verifyToken();
    } else {
      setLoading(false);
    }
  }, []);

  const verifyToken = async () => {
    try {
      const response = await api.get("/admin/verify");
      if (response.data.success) {
        setAdmin(response.data.admin);
      } else {
        localStorage.removeItem("adminToken");
        delete api.defaults.headers.common["Authorization"];
      }
    } catch (error) {
      localStorage.removeItem("adminToken");
      delete api.defaults.headers.common["Authorization"];
    } finally {
      setLoading(false);
    }
  };

  const login = async (
    username: string,
    password: string
  ): Promise<boolean> => {
    try {
      const response = await api.post("/admin/login", { username, password });
      if (response.data.success) {
        const { token, admin } = response.data;
        localStorage.setItem("adminToken", token);
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        setAdmin(admin);
        return true;
      }
      return false;
    } catch (error) {
      console.error("Login error:", error);
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem("adminToken");
    delete api.defaults.headers.common["Authorization"];
    setAdmin(null);
  };

  const value = {
    admin,
    isAuthenticated,
    login,
    logout,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

