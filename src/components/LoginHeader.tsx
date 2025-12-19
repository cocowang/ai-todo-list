import React from 'react';
import './LoginHeader.scss';

const LoginHeader: React.FC = () => {
  return (
    <div className="login-header">
      <div className="login-logo">
        <img src="/image/mjb3qjzm-lu2myup.png" alt="Logo" className="login-frame" />
        <p className="login-header-title">To Do 元气加油站</p>
      </div>
    </div>
  );
};

export default LoginHeader;