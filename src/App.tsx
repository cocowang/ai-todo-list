import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, theme } from 'antd';
import Navigation from './components/Navigation';
import HomePage from './pages/HomePage';
import TaskManagementPage from './pages/TaskManagementPage';
import StatisticsPage from './pages/StatisticsPage';
import AnalysisPage from './pages/AnalysisPage';
import CompanionPage from './pages/CompanionPage';
import CompanionDetailPage from './pages/CompanionDetailPage';
import ConfigPage from './pages/ConfigPage';
import TagManagementPage from './pages/TagManagementPage';
import TTSComparisonPage from './pages/TTSComparisonPage';
import WelcomePage from './pages/WelcomePage';
import LoginPage from './pages/LoginPage';
import { TaskProvider } from './context/TaskContext';
import { TagProvider } from './context/TagContext';
import { CompanionProvider } from './context/CompanionContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import './App.scss';

// 认证保护组件
const AuthGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div className="loading-container">加载中...</div>;
  }

  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

const App: React.FC = () => {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#667eea',
          borderRadius: 8,
          fontSize: 14,
        },
        algorithm: theme.defaultAlgorithm,
      }}
    >
      <Router>
        <AuthProvider>
          <TagProvider>
            <TaskProvider>
              <CompanionProvider>
                <Routes>
                  {/* 登录页面 */}
                  <Route path="/login" element={<LoginPage />} />
                  
                  {/* 受保护路由 - 使用AuthGuard组件包装 */}
                  <Route path="/index" element={<AuthGuard><WelcomePage /></AuthGuard>} />
                  <Route path="/dashboard" element={<AuthGuard><Navigation><HomePage /></Navigation></AuthGuard>} />
                  <Route path="/tasks" element={<AuthGuard><Navigation><TaskManagementPage /></Navigation></AuthGuard>} />
                  <Route path="/statistics" element={<AuthGuard><Navigation><StatisticsPage /></Navigation></AuthGuard>} />
                  <Route path="/analysis" element={<AuthGuard><Navigation><AnalysisPage /></Navigation></AuthGuard>} />
                  <Route path="/companion" element={<AuthGuard><Navigation><CompanionPage /></Navigation></AuthGuard>} />
                  <Route path="/companion/:id" element={<AuthGuard><Navigation><CompanionDetailPage /></Navigation></AuthGuard>} />
                  <Route path="/tags" element={<AuthGuard><Navigation><TagManagementPage /></Navigation></AuthGuard>} />
                  <Route path="/config" element={<AuthGuard><Navigation><ConfigPage /></Navigation></AuthGuard>} />
                  <Route path="/tts-comparison" element={<AuthGuard><Navigation><TTSComparisonPage /></Navigation></AuthGuard>} />
                  
                  {/* 根路径重定向到登录页面 */}
                  <Route path="/" element={<Navigate to="/login" replace />} />
                  
                  {/* 其他未匹配路径重定向到登录页面 */}
                  <Route path="*" element={<Navigate to="/login" replace />} />
                </Routes>
              </CompanionProvider>
            </TaskProvider>
          </TagProvider>
        </AuthProvider>
      </Router>
    </ConfigProvider>
  );
};

export default App;
