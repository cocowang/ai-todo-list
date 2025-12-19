import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Modal, Form, Input, Button, Tabs } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons';
import PositiveQuoteParticleSystem from '../components/PositiveQuoteParticleSystem';
import './WelcomePage.scss';

const { TabPane } = Tabs;

const WelcomePage: React.FC = () => {
  const navigate = useNavigate();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [activeTab, setActiveTab] = useState('login');
  const [countdown, setCountdown] = useState(30);
  const [showCountdown, setShowCountdown] = useState(false);
  const timerRef = useRef<number | null>(null);
  const countdownRef = useRef<number | null>(null);

  // 30秒倒计时
  useEffect(() => {
    // 5秒后开始显示倒计时
    timerRef.current = setTimeout(() => {
      setShowCountdown(true);
      
      // 开始倒计时
      countdownRef.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            // 倒计时结束，显示弹窗
            setIsModalVisible(true);
            setShowCountdown(false);
            if (countdownRef.current) {
              clearInterval(countdownRef.current);
            }
            return 30;
          }
          return prev - 1;
        });
      }, 1000);
    }, 5000);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
      }
    };
  }, []);

  // 处理导航（左滑手势触发或按钮点击）
  const handleNavigate = () => {
    navigate('/dashboard');
  };

  // 处理立即体验按钮点击
  const handleExperienceClick = () => {
    navigate('/dashboard');
  };

  // 处理弹窗关闭
  const handleModalClose = () => {
    setIsModalVisible(false);
  };

  // 处理登录
  const handleLogin = (values: { username: string; password: string }) => {
    console.log('登录信息:', values);
    // 这里可以添加登录逻辑
    setIsModalVisible(false);
    navigate('/tasks');
  };

  // 处理注册
  const handleRegister = (values: { username: string; email: string; password: string }) => {
    console.log('注册信息:', values);
    // 这里可以添加注册逻辑
    setIsModalVisible(false);
    navigate('/tasks');
  };

  return (
    <div className="welcome-page">
      {/* 3D粒子系统 */}
      <PositiveQuoteParticleSystem 
        onNavigate={handleNavigate}
      />
      
      {/* 倒计时提示 */}
      {showCountdown && (
        <div className="countdown-overlay">
          <div className="countdown-content">
            <p>登录注册弹窗将在</p>
            <div className="countdown-number">{countdown}</div>
            <p>秒后自动弹出</p>
            <Button 
              type="primary" 
              onClick={() => setIsModalVisible(true)}
              className="immediate-btn"
            >
              立即打开
            </Button>
          </div>
        </div>
      )}
      
      {/* 内容容器 */}
      <div className="content-container">
        {/* Slogan */}
        <div className="slogan">
          化被动为主动，在Todo路上从容生长，效率与趣味通行
        </div>
        
        {/* 立即体验按钮 */}
        <button 
          className="experience-btn" 
          onClick={handleExperienceClick}
        >
          立即体验
        </button>
      </div>

      {/* 登录注册弹窗 */}
      <Modal
        title="欢迎来到任务管理系统"
        visible={isModalVisible}
        onCancel={handleModalClose}
        footer={null}
        centered
        width={400}
        className="auth-modal"
      >
        <Tabs activeKey={activeTab} onChange={setActiveTab} centered>
          <TabPane tab="登录" key="login">
            <Form
              name="login"
              onFinish={handleLogin}
              autoComplete="off"
              layout="vertical"
            >
              <Form.Item
                name="username"
                rules={[{ required: true, message: '请输入用户名!' }]}
              >
                <Input 
                  prefix={<UserOutlined />} 
                  placeholder="用户名" 
                  size="large"
                />
              </Form.Item>

              <Form.Item
                name="password"
                rules={[{ required: true, message: '请输入密码!' }]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="密码"
                  size="large"
                />
              </Form.Item>

              <Form.Item>
                <Button type="primary" htmlType="submit" block size="large">
                  登录
                </Button>
              </Form.Item>
            </Form>
          </TabPane>
          
          <TabPane tab="注册" key="register">
            <Form
              name="register"
              onFinish={handleRegister}
              autoComplete="off"
              layout="vertical"
            >
              <Form.Item
                name="username"
                rules={[{ required: true, message: '请输入用户名!' }]}
              >
                <Input 
                  prefix={<UserOutlined />} 
                  placeholder="用户名" 
                  size="large"
                />
              </Form.Item>

              <Form.Item
                name="email"
                rules={[
                  { required: true, message: '请输入邮箱!' },
                  { type: 'email', message: '请输入有效的邮箱地址!' }
                ]}
              >
                <Input 
                  prefix={<MailOutlined />} 
                  placeholder="邮箱" 
                  size="large"
                />
              </Form.Item>

              <Form.Item
                name="password"
                rules={[{ required: true, message: '请输入密码!' }]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="密码"
                  size="large"
                />
              </Form.Item>

              <Form.Item
                name="confirmPassword"
                dependencies={['password']}
                rules={[
                  { required: true, message: '请确认密码!' },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('password') === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error('两次输入的密码不一致!'));
                    },
                  }),
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="确认密码"
                  size="large"
                />
              </Form.Item>

              <Form.Item>
                <Button type="primary" htmlType="submit" block size="large">
                  注册
                </Button>
              </Form.Item>
            </Form>
          </TabPane>
        </Tabs>
      </Modal>
    </div>
  );
};

export default WelcomePage;