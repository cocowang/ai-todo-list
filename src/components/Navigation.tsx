import React, { useState } from 'react';
import { Layout, Menu, Button, Avatar, Dropdown, message } from 'antd';
import { 
  HomeOutlined, 
  CalendarOutlined, 
  BarChartOutlined, 
  AreaChartOutlined, 
  SettingOutlined,
  UserOutlined,
  MenuOutlined,
  TagsOutlined,
  LogoutOutlined
} from '@ant-design/icons';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navigation.scss';

const { Header, Sider, Content } = Layout;

interface NavigationProps {
  children: React.ReactNode;
}

const Navigation: React.FC<NavigationProps> = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();

  const menuItems = [
    { key: '/dashboard', label: <Link to="/dashboard">元气看板</Link>, icon: <HomeOutlined /> },
    { key: '/companion', label: <Link to="/companion">元气搭档</Link>, icon: <UserOutlined /> },
    { key: '/tasks', label: <Link to="/tasks">任务管理</Link>, icon: <CalendarOutlined /> },
    { key: '/tags', label: <Link to="/tags">分类/标签管理</Link>, icon: <TagsOutlined /> },
    { key: '/statistics', label: <Link to="/statistics">任务统计</Link>, icon: <BarChartOutlined /> },
    { key: '/analysis', label: <Link to="/analysis">任务分析</Link>, icon: <AreaChartOutlined /> },
    { key: '/config', label: <Link to="/config">配置</Link>, icon: <SettingOutlined /> },
  ];

  // 登出处理
  const handleLogout = () => {
    logout();
    message.success('登出成功');
  };

  // 用户菜单
  const userMenuItems = [
    {
      key: 'logout',
      label: (
        <div onClick={handleLogout} style={{ cursor: 'pointer' }}>
          <LogoutOutlined /> 登出
        </div>
      ),
    },
  ];

  return (
    <Layout className="app-layout">
      <Header className="app-header">
        <div className="header-left">
          <Button 
            type="text" 
            icon={<MenuOutlined />} 
            onClick={() => setCollapsed(!collapsed)}
            className="menu-toggle"
          />
          <div className="logo">
            <span className="logo-text">To Do 元气加油站</span>
          </div>
        </div>
        <div className="header-right">
          <Dropdown menu={{ items: userMenuItems }} trigger={['click']}>
            <div className="user-info" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
              <Avatar size={40} icon={<UserOutlined />} alt={user?.username} />
              <span className="username" style={{ marginLeft: 8 }}>{user?.username}</span>
            </div>
          </Dropdown>
        </div>
      </Header>
      <Layout>
        <Sider 
          width={200} 
          theme="light" 
          collapsible 
          collapsed={collapsed}
          className="app-sider"
        >
          <Menu 
            mode="inline" 
            defaultSelectedKeys={['/']}
            selectedKeys={[location.pathname]}
            items={menuItems}
            className="app-menu"
          />
        </Sider>
        <Content className="app-content">
          {children}
        </Content>
      </Layout>
    </Layout>
  );
};

export default Navigation;
