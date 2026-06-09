import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService, adminService, logoutUser } from '../services/api';

export interface User {
  userId: string;
  userName: string;
  email: string;
  role: 'customer' | 'admin';
}

interface AuthContextType {
  user: User | null;
  isLoggedIn: boolean;
  isAdmin: boolean;
  loading: boolean;
  login: (credentials: any) => Promise<any>;
  adminLogin: (credentials: any) => Promise<any>;
  register: (registerData: any) => Promise<any>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Restore session from localStorage on mount
  useEffect(() => {
    const initAuth = () => {
      const token = localStorage.getItem('accessToken');
      const role = localStorage.getItem('userRole') as 'customer' | 'admin' | null;
      const dataStr = localStorage.getItem('userData');

      if (token && role && dataStr) {
        try {
          const parsedData = JSON.parse(dataStr);
          setUser({
            userId: parsedData.userId || parsedData.adminId || parsedData._id,
            userName: parsedData.userName || parsedData.adminName,
            email: parsedData.email,
            role: role,
          });
        } catch (e) {
          console.error('Failed to parse user data from localStorage', e);
          logoutUser();
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    };

    initAuth();

    // Listen for global logout events (from API interceptor)
    const handleLogout = () => {
      setUser(null);
    };
    window.addEventListener('auth_logout', handleLogout);

    return () => {
      window.removeEventListener('auth_logout', handleLogout);
    };
  }, []);

  const login = async (credentials: any) => {
    try {
      const response = await authService.login(credentials);
      if (response.success && response.tokens) {
        localStorage.setItem('accessToken', response.tokens.accessToken);
        localStorage.setItem('refreshToken', response.tokens.refreshToken);
        localStorage.setItem('userRole', 'customer');
        localStorage.setItem('userData', JSON.stringify(response.data));

        setUser({
          userId: response.data.userId,
          userName: response.data.userName,
          email: response.data.email,
          role: 'customer',
        });
      }
      return response;
    } catch (error) {
      throw error;
    }
  };

  const adminLogin = async (credentials: any) => {
    try {
      const response = await adminService.login(credentials);
      if (response.success && response.tokens) {
        localStorage.setItem('accessToken', response.tokens.accessToken);
        localStorage.setItem('refreshToken', response.tokens.refreshToken);
        localStorage.setItem('userRole', 'admin');
        localStorage.setItem('userData', JSON.stringify(response.data));

        setUser({
          userId: response.data.adminId,
          userName: response.data.adminName,
          email: response.data.email,
          role: 'admin',
        });
      }
      return response;
    } catch (error) {
      throw error;
    }
  };

  const register = async (registerData: any) => {
    try {
      return await authService.register(registerData);
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    logoutUser();
    setUser(null);
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      const updated = { ...user, ...userData };
      setUser(updated);
      localStorage.setItem('userData', JSON.stringify(updated));
    }
  };

  const isLoggedIn = !!user;
  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn,
        isAdmin,
        loading,
        login,
        adminLogin,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
