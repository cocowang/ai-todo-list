import React, { useState } from 'react';
import { Card, Select, Button, Row, Col, Space } from 'antd';
import { 
  ExportOutlined,
  BarChartOutlined,
  PieChartOutlined,
  CalendarOutlined,
  LineChartOutlined
} from '@ant-design/icons';
import './StatisticsPage.scss';

const { Option } = Select;

const StatisticsPage: React.FC = () => {
  const [timeDimension, setTimeDimension] = useState<string>('week');
  const [chartType, setChartType] = useState<string>('completionRate');



  const timeOptions = [
    { value: 'week', label: '周' },
    { value: 'month', label: '月' },
    { value: 'year', label: '年' }
  ];

  const chartOptions = [
    { key: 'completionRate', label: '任务完成率趋势图', icon: <LineChartOutlined /> },
    { key: 'taskType', label: '任务类型占比饼图', icon: <PieChartOutlined /> },
    { key: 'heatmap', label: '耗时分布热力图', icon: <CalendarOutlined /> },
    { key: 'tagUsage', label: '标签使用统计柱状图', icon: <BarChartOutlined /> }
  ];

  const renderChart = () => {
    switch (chartType) {
      case 'completionRate':
        return (
          <div className="chart-container">
            <div className="chart-placeholder line-chart">
              <LineChartOutlined className="chart-icon" />
              <p>任务完成率趋势图</p>
              <p className="chart-desc">展示{timeDimension === 'week' ? '每周' : timeDimension === 'month' ? '每月' : '每年'}的任务完成率变化</p>
            </div>
          </div>
        );
      case 'taskType':
        return (
          <div className="chart-container">
            <div className="chart-placeholder pie-chart">
              <PieChartOutlined className="chart-icon" />
              <p>任务类型占比饼图</p>
              <p className="chart-desc">展示不同类型任务的占比分布</p>
            </div>
          </div>
        );
      case 'heatmap':
        return (
          <div className="chart-container">
            <div className="chart-placeholder heatmap-chart">
              <CalendarOutlined className="chart-icon" />
              <p>耗时分布热力图</p>
              <p className="chart-desc">以日历形式展示每日任务完成情况</p>
            </div>
          </div>
        );
      case 'tagUsage':
        return (
          <div className="chart-container">
            <div className="chart-placeholder bar-chart">
              <BarChartOutlined className="chart-icon" />
              <p>标签使用统计柱状图</p>
              <p className="chart-desc">展示各标签的使用频率</p>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="statistics-page">
      <div className="page-header">
        <h1 className="page-title">任务统计</h1>
        <Space>
          <Select
            value={timeDimension}
            onChange={setTimeDimension}
            className="time-select"
          >
            {timeOptions.map(option => (
              <Option key={option.value} value={option.value}>
                {option.label}统计
              </Option>
            ))}
          </Select>
          <Button 
            type="primary" 
            icon={<ExportOutlined />}
            className="export-btn"
          >
            导出数据
          </Button>
        </Space>
      </div>

      {/* 图表切换菜单 */}
      <Card className="chart-menu-card">
        <div className="chart-menu">
          {chartOptions.map(option => (
            <Button
              key={option.key}
              type={chartType === option.key ? 'primary' : 'default'}
              icon={option.icon}
              onClick={() => setChartType(option.key)}
              className={`chart-menu-btn ${chartType === option.key ? 'active' : ''}`}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </Card>

      {/* 辅助统计卡片 */}
      <Row gutter={[16, 16]} className="stat-cards-row">
        <Col xs={24} sm={12} md={6}>
          <Card className="mini-stat-card">
            <div className="stat-content">
              <div className="stat-number">85%</div>
              <div className="stat-label">周完成率</div>
              <div className="stat-change positive">+5%</div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="mini-stat-card">
            <div className="stat-content">
              <div className="stat-number">12</div>
              <div className="stat-label">本周任务总数</div>
              <div className="stat-change positive">+2</div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="mini-stat-card">
            <div className="stat-content">
              <div className="stat-number">6.5h</div>
              <div className="stat-label">平均完成时间</div>
              <div className="stat-change negative">-0.5h</div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="mini-stat-card">
            <div className="stat-content">
              <div className="stat-number">周三</div>
              <div className="stat-label">最高效工作日</div>
              <div className="stat-change neutral">持续3周</div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* 主图表区域 */}
      <Card className="main-chart-card">
        {renderChart()}
      </Card>
    </div>
  );
};

export default StatisticsPage;
