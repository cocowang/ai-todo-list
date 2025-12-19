import React, { createContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { safeStorage } from '../utils/storage';

interface User {
  id: string;
  username: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const navigate = useNavigate();

  // 检查本地存储中的用户信息
  useEffect(() => {
    try {
      const storedUser = safeStorage.get<User | null>('user', null);
      if (storedUser) {
        setUser(storedUser);
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Failed to load user from storage:', error);
      safeStorage.remove('user');
    } finally {
      setLoading(false);
    }
  }, []);

  // 使用更安全的密码哈希算法
  const hashPassword = async (password: string): Promise<string> => {
    // 使用 SHA-256 配合盐值进行密码哈希
    const salt = 'energy-task-management-salt-2025';
    try {
      // 尝试使用更安全的 SHA-256 哈希
      const encoder = new TextEncoder();
      const data = encoder.encode(salt + password);
      const buffer = await crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(buffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    } catch {
      // 降级方案：如果 crypto API 不可用，使用简单的哈希
      // 使用更复杂的自定义哈希算法作为降级方案
      let hash = 0;
      for (let i = 0; i < (salt + password).length; i++) {
        const char = (salt + password).charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32bit integer
      }
      return Math.abs(hash).toString(16).padStart(8, '0');
    }
  };

  // 模拟用户数据存储（实际项目中应使用后端数据库）
  const getUsersFromStorage = (): Record<string, { id: string; username: string; password: string }> => {
    return safeStorage.get<Record<string, { id: string; username: string; password: string }>>('users', {});
  };

  const saveUserToStorage = (username: string, hashedPassword: string): string => {
    const users = getUsersFromStorage();
    // 生成唯一的用户ID，使用用户名的哈希值加上时间戳，确保同一用户始终使用相同ID
    const userId = `user-${btoa(username)}-${username.length}`;
    users[username] = { id: userId, username, password: hashedPassword };
    safeStorage.set('users', users);
    return userId;
  };

  const login = async (username: string, password: string): Promise<void> => {
    setLoading(true);
    try {
      // 模拟 API 请求延迟
      await new Promise(resolve => setTimeout(resolve, 500));

      const users = getUsersFromStorage();
      const userData = users[username];

      if (userData) {
        const hashedPassword = await hashPassword(password);
        if (userData.password === hashedPassword) {
          const loggedInUser: User = {
            id: userData.id,
            username: userData.username
          };
          setUser(loggedInUser);
          setIsAuthenticated(true);
          safeStorage.set('user', loggedInUser);
          navigate('/dashboard');
        } else {
          throw new Error('用户名或密码错误');
        }
      } else {
        throw new Error('用户名或密码错误');
      }
    } catch (error) {
      setLoading(false);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (username: string, password: string): Promise<void> => {
    setLoading(true);
    try {
      // 模拟 API 请求延迟
      await new Promise(resolve => setTimeout(resolve, 500));

      const users = getUsersFromStorage();
      if (users[username]) {
        throw new Error('用户名已存在');
      }

      const hashedPassword = await hashPassword(password);
      saveUserToStorage(username, hashedPassword);

      // 注册成功后自动登录
      await login(username, password);
    } catch (error) {
      setLoading(false);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = (): void => {
    setUser(null);
    setIsAuthenticated(false);
    safeStorage.remove('user');
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// 自定义 Hook 方便使用 AuthContext
export const useAuth = (): AuthContextType => {
  const context = React.useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};