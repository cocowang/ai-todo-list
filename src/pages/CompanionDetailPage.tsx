import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Card, Button, Avatar, Tag, Row, Col, Spin } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { mockCompanions } from '../utils/mockData';
import { useCompanionContext } from '../context/CompanionContext';

const CompanionDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const companion = mockCompanions.find(c => c.id === id) || mockCompanions[0];
  const navigate = useNavigate();
  const { selectCompanion } = useCompanionContext();
  const [loading, setLoading] = React.useState(false);

  // 处理选择角色事件
  const handleSelectCompanion = () => {
    setLoading(true);
    // 选择角色
    selectCompanion(companion);
    // 添加短暂延迟，模拟加载效果
    setTimeout(() => {
      setLoading(false);
      // 跳转到任务管理页面
      navigate('/tasks');
    }, 1000);
  };

  return (
    <div style={{ padding: '24px', minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px', background: 'rgba(255, 255, 255, 0.95)', padding: '16px 24px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)' }}>
        <Link to="/companion">
          <Button type="text" icon={<ArrowLeftOutlined />} style={{ fontSize: '16px', fontWeight: 500, color: '#667eea' }}>
            返回元气搭档列表
          </Button>
        </Link>
        <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 600, color: '#333' }}>{companion.name} - 详情</h1>
      </div>

      <Card style={{ background: 'rgba(255, 255, 255, 0.95)', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)' }}>
        <Row gutter={[32, 32]}>
          {/* 左侧：人物形象 */}
          <Col xs={24} md={8} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '24px' }}>
            {companion.id === '1' ? (
              // 朱迪详情页显示image 32
              <img 
                src="/image/mjb3n8ah-ihwfue8.png" 
                style={{ 
                  width: '100%', 
                  maxWidth: '300px', 
                  height: 'auto',
                  objectFit: 'contain'
                }} 
              />
            ) : companion.id === '2' ? (
              // 尼克详情页显示image 34
              <img 
                src="/image/mjb3q6ye-6035aoz.png" 
                style={{ 
                  width: '100%', 
                  maxWidth: '300px', 
                  height: 'auto',
                  objectFit: 'contain'
                }} 
              />
            ) : companion.id === '3' ? (
              // 闪电详情页显示image 35
              <img 
                src="/image/mjb3qead-mhoifku.png" 
                style={{ 
                  width: '100%', 
                  maxWidth: '300px', 
                  height: 'auto',
                  objectFit: 'contain'
                }} 
              />
            ) : companion.id === '4' ? (
              // 小沪详情页显示image 38
              <img 
                src="/image/mjb3qjzm-lu2myup.png" 
                style={{ 
                  width: '100%', 
                  maxWidth: '300px', 
                  height: 'auto',
                  objectFit: 'contain'
                }} 
              />
            ) : (
              // 其他人物显示默认头像
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '250px', height: '250px', borderRadius: '50%', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '8px' }}>
                <Avatar size={250} src={companion.avatar} style={{ border: '4px solid #fff', objectFit: 'cover' }} />
              </div>
            )}
          </Col>

          {/* 右侧：人物详情 */}
          <Col xs={24} md={16} style={{ padding: '24px' }}>
            <div style={{ marginBottom: '24px' }}>
              <h2 style={{ margin: '0 0 8px 0', fontSize: '28px', fontWeight: 600, color: '#333' }}>{companion.name}</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <Tag color="blue" style={{ fontSize: '14px', fontWeight: 500 }}>{companion.occupation}</Tag>
                <span style={{ fontSize: '16px', color: '#666' }}>{companion.age}岁 | {companion.gender}</span>
              </div>
              <div style={{ marginTop: '16px' }}>
                <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: 500, color: '#333' }}>性格特点</h3>
                <p style={{ margin: 0, fontSize: '16px', color: '#666', lineHeight: '1.6' }}>{companion.personality}</p>
              </div>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: 500, color: '#333' }}>擅长领域</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {companion.specialties.map(specialty => (
                  <Tag key={specialty} style={{ fontSize: '14px', backgroundColor: 'rgba(102, 126, 234, 0.1)', color: '#667eea', border: '1px solid rgba(102, 126, 234, 0.3)' }}>{specialty}</Tag>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: 500, color: '#333' }}>背景故事</h3>
              <p style={{ margin: 0, fontSize: '16px', color: '#666', lineHeight: '1.6' }}>{companion.background}</p>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: 500, color: '#333' }}>互动风格</h3>
              <p style={{ margin: 0, fontSize: '16px', color: '#666', lineHeight: '1.6' }}>{companion.interactionStyle}</p>
            </div>

            <div style={{ marginTop: '32px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <Button 
                type="primary" 
                style={{ fontSize: '18px', fontWeight: 500, padding: '12px 32px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', borderRadius: '8px' }}
                onClick={handleSelectCompanion}
                loading={loading}
                block
              >
                {loading ? (
                  <Spin size="small" style={{ marginRight: '8px' }} />
                ) : null}
                选择{companion.name}作为搭档
              </Button>
            </div>
          </Col>
        </Row>
      </Card>
    </div>
  );
};

export default CompanionDetailPage;
