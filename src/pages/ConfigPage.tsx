import React, { useState } from 'react';
import { Card, Form, Input, InputNumber, Button, Switch, message } from 'antd';
import { 
  SaveOutlined, 
  LockOutlined, 
  EyeOutlined,
  EyeInvisibleOutlined
} from '@ant-design/icons';
import { mockModelConfig } from '../utils/mockData';
import './ConfigPage.scss';

// 直接在文件中定义ModelConfig类型
interface ModelConfig {
  id: string;
  userId: string;
  apiKey: string;
  temperature: number;
  maxTokens: number;
  systemPrompt: string;
  modelVersion: string;
  createdAt: Date;
  updatedAt: Date;
}

const ConfigPage: React.FC = () => {
  const [form] = Form.useForm();
  const [modelConfig] = useState<ModelConfig>(mockModelConfig);

  const [isSaving, setIsSaving] = useState(false);

  const handleSave = () => {
    form.validateFields().then(values => {
      setIsSaving(true);
      // 模拟保存配置过程
      setTimeout(() => {
        setIsSaving(false);
        message.success('配置保存成功');
        console.log('保存的配置:', values);
      }, 1000);
    }).catch(info => {
      message.error('保存失败，请检查表单');
      console.log('表单验证失败:', info);
    });
  };

  return (
    <div className="config-page">
      <h1 className="page-title">大模型密钥配置</h1>
      
      {/* API密钥管理 */}
      <Card className="config-card api-key-card">
        <div className="card-header">
          <h2 className="section-title">API密钥管理</h2>
        </div>
        <Form
          form={form}
          layout="vertical"
          initialValues={modelConfig}
        >
          <Form.Item
            name="apiKey"
            label="DeepSeek API密钥"
            rules={[{ required: true, message: '请输入API密钥' }]}
            className="form-item"
          >
            <Input.Password
              placeholder="请输入DeepSeek API密钥"
              iconRender={(visible) => (visible ? <EyeOutlined /> : <EyeInvisibleOutlined />)}
              className="api-key-input"
            />
          </Form.Item>
          
          {/* 模型参数设置 */}
          <Card className="nested-card model-params-card">
            <div className="card-header">
              <h2 className="section-title">模型参数设置</h2>
            </div>
            <div className="params-grid">
              <Form.Item
                name="temperature"
                label="温度"
                rules={[{ required: true, message: '请输入温度值' }]}
                className="form-item"
              >
                <InputNumber
                  min={0}
                  max={1}
                  step={0.1}
                  placeholder="0.0 - 1.0"
                  className="param-input"
                />
              </Form.Item>
              <Form.Item
                name="maxTokens"
                label="最大生成tokens数"
                rules={[{ required: true, message: '请输入最大生成tokens数' }]}
                className="form-item"
              >
                <InputNumber
                  min={100}
                  max={4000}
                  step={100}
                  placeholder="100 - 4000"
                  className="param-input"
                />
              </Form.Item>
              <Form.Item
                name="modelVersion"
                label="模型版本"
                rules={[{ required: true, message: '请选择模型版本' }]}
                className="form-item full-width"
              >
                <Input
                  placeholder="请输入模型版本"
                  className="param-input"
                />
              </Form.Item>
              <Form.Item
                name="systemPrompt"
                label="自定义系统提示词"
                className="form-item full-width"
              >
                <Input.TextArea
                  rows={4}
                  placeholder="请输入自定义系统提示词"
                  className="system-prompt-input"
                />
              </Form.Item>
            </div>
          </Card>
          
          {/* 密钥安全设置 */}
          <Card className="nested-card security-card">
            <div className="card-header">
              <h2 className="section-title">密钥安全设置</h2>
            </div>
            <div className="security-settings">
              <div className="security-item">
                <div className="security-info">
                  <LockOutlined className="security-icon" />
                  <div className="security-text">
                    <div className="security-label">API密钥加密存储</div>
                    <div className="security-description">启用后，API密钥将以加密方式存储</div>
                  </div>
                </div>
                <Switch checked defaultChecked />
              </div>
              <div className="security-item">
                <div className="security-info">
                  <LockOutlined className="security-icon" />
                  <div className="security-text">
                    <div className="security-label">安全提示</div>
                    <div className="security-description">API密钥是您访问DeepSeek服务的重要凭证，请妥善保管，不要泄露给他人</div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
          
          <Form.Item className="form-actions">
            <Button 
              type="primary" 
              icon={<SaveOutlined />}
              onClick={handleSave}
              loading={isSaving}
              className="save-btn"
            >
              保存配置
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default ConfigPage;
