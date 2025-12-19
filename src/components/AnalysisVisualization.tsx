import React from 'react';
import { Bar, Pie, Radar } from '@ant-design/charts';
import { Card, Row, Col, Statistic, Tag, List } from 'antd';
import type { DeepSeekAnalysisResult } from '../services/deepseekService';

interface AnalysisVisualizationProps {
  analysisResult: DeepSeekAnalysisResult;
}

const AnalysisVisualization: React.FC<AnalysisVisualizationProps> = ({ analysisResult }) => {
  // 准备图表数据
  const statusDistributionData = [
    { type: '待办', value: analysisResult.taskDistribution.status.todo },
    { type: '进行中', value: analysisResult.taskDistribution.status.inProgress },
    { type: '已完成', value: analysisResult.taskDistribution.status.completed },
    { type: '逾期', value: analysisResult.taskDistribution.status.overdue }
  ];

  const priorityDistributionData = [
    { type: '低优先级', value: analysisResult.taskDistribution.priority.low },
    { type: '中优先级', value: analysisResult.taskDistribution.priority.medium },
    { type: '高优先级', value: analysisResult.taskDistribution.priority.high }
  ];

  const tagDistributionData = Object.entries(analysisResult.taskDistribution.tags)
    .map(([tag, count]) => ({ type: tag, value: count }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8); // 只显示前8个标签

  // 准备雷达图数据
  const radarData = [
    {
      subject: '完成率',
      value: analysisResult.completionRate,
      fullMark: 100
    },
    {
      subject: '平均完成时间',
      value: Math.max(0, 10 - analysisResult.averageCompletionTime), // 转换为分数（时间越短分数越高）
      fullMark: 10
    },
    {
      subject: '任务多样性',
      value: Object.keys(analysisResult.taskDistribution.tags).length * 10,
      fullMark: 100
    },
    {
      subject: '优先级平衡',
      value: Math.min(
        analysisResult.taskDistribution.priority.low,
        analysisResult.taskDistribution.priority.medium,
        analysisResult.taskDistribution.priority.high
      ) * 10,
      fullMark: 50
    }
  ];

  // 柱状图配置
  const barConfig = {
    data: statusDistributionData,
    xField: 'type',
    yField: 'value',
    colorField: 'type',
    color: ['#ff9800', '#2196f3', '#4caf50', '#f44336'],
    label: {
      position: 'middle',
      style: {
        fill: '#FFFFFF',
        opacity: 0.6
      }
    },
    tooltip: {
      formatter: (datum: any) => {
        return {
          name: datum.type,
          value: datum.value
        };
      }
    }
  };

  // 饼图配置
  const pieConfig = {
    data: priorityDistributionData,
    angleField: 'value',
    colorField: 'type',
    color: ['#4caf50', '#ff9800', '#f44336'],
    radius: 0.8,
    label: {
      type: 'outer',
      content: '{name}: {percentage}'
    },
    tooltip: {
      formatter: (datum: any) => {
        return {
          name: datum.type,
          value: datum.value
        };
      }
    }
  };

  // 标签分布柱状图配置
  const tagBarConfig = {
    data: tagDistributionData,
    xField: 'type',
    yField: 'value',
    color: '#667eea',
    tooltip: {
      formatter: (datum: any) => {
        return {
          name: datum.type,
          value: datum.value
        };
      }
    }
  };

  // 雷达图配置
  const radarConfig = {
    data: radarData,
    xField: 'subject',
    yField: 'value',
    meta: {
      value: {
        max: 100
      }
    },
    color: '#667eea',
    area: {
      style: {
        fillOpacity: 0.6
      }
    },
    tooltip: {
      formatter: (datum: any) => {
        return {
          name: datum.subject,
          value: datum.value
        };
      }
    }
  };

  return (
    <div className="analysis-visualization">
      {/* 关键指标卡片 */}
      <Row gutter={[16, 16]} className="metrics-row">
        <Col xs={24} sm={12} md={6}>
          <Card className="metric-card">
            <Statistic
              title="任务完成率"
              value={analysisResult.completionRate}
              suffix="%"
              styles={{ content: { color: '#667eea' } }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="metric-card">
            <Statistic
              title="平均完成时间"
              value={analysisResult.averageCompletionTime}
              suffix="小时"
              styles={{ content: { color: '#f093fb' } }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="metric-card">
            <Statistic
              title="最高效工作日"
              value={analysisResult.mostProductiveDay}
              styles={{ content: { color: '#4facfe' } }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="metric-card">
            <Statistic
              title="任务总数"
              value={
                analysisResult.taskDistribution.status.todo +
                analysisResult.taskDistribution.status.inProgress +
                analysisResult.taskDistribution.status.completed +
                analysisResult.taskDistribution.status.overdue
              }
              styles={{ content: { color: '#764ba2' } }}
            />
          </Card>
        </Col>
      </Row>

      {/* 图表区域 */}
      <Row gutter={[16, 16]} className="charts-row">
        {/* 任务状态分布 - 柱状图 */}
        <Col xs={24} md={12}>
          <Card className="chart-card">
            <h4 style={{ marginBottom: 16, fontSize: 16, fontWeight: 500 }}>任务状态分布</h4>
            <div style={{ height: 300 }}>
              <Bar {...barConfig} />
            </div>
          </Card>
        </Col>

        {/* 任务优先级分布 - 饼图 */}
        <Col xs={24} md={12}>
          <Card className="chart-card">
            <h4 style={{ marginBottom: 16, fontSize: 16, fontWeight: 500 }}>任务优先级分布</h4>
            <div style={{ height: 300 }}>
              <Pie {...pieConfig} />
            </div>
          </Card>
        </Col>

        {/* 标签分布 - 柱状图 */}
        <Col xs={24} md={12}>
          <Card className="chart-card">
            <h4 style={{ marginBottom: 16, fontSize: 16, fontWeight: 500 }}>标签使用分布</h4>
            <div style={{ height: 300 }}>
              <Bar {...tagBarConfig} />
            </div>
          </Card>
        </Col>

        {/* 任务效率雷达图 */}
        <Col xs={24} md={12}>
          <Card className="chart-card">
            <h4 style={{ marginBottom: 16, fontSize: 16, fontWeight: 500 }}>任务效率综合分析</h4>
            <div style={{ height: 300 }}>
              <Radar {...radarConfig} />
            </div>
          </Card>
        </Col>
      </Row>

      {/* 分析报告内容 */}
      <Row gutter={[16, 16]} className="report-content-row">
        {/* 分析摘要 */}
        <Col xs={24}>
          <Card className="report-card">
            <h3 style={{ marginBottom: 16, fontSize: 18, fontWeight: 600 }}>分析摘要</h3>
            <p style={{ fontSize: 16, lineHeight: 1.6, color: '#333' }}>{analysisResult.summary}</p>
          </Card>
        </Col>

        {/* 关键洞察 */}
        <Col xs={24} md={12}>
          <Card className="report-card">
            <h3 style={{ marginBottom: 16, fontSize: 18, fontWeight: 600 }}>关键洞察</h3>
            <List
              dataSource={analysisResult.insights}
              renderItem={(insight, index) => (
                <List.Item>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <Tag color="blue" style={{ marginRight: 8 }}>{index + 1}</Tag>
                    <span>{insight}</span>
                  </div>
                </List.Item>
              )}
            />
          </Card>
        </Col>

        {/* 建议 */}
        <Col xs={24} md={12}>
          <Card className="report-card">
            <h3 style={{ marginBottom: 16, fontSize: 18, fontWeight: 600 }}>改进建议</h3>
            <List
              dataSource={analysisResult.recommendations}
              renderItem={(recommendation, index) => (
                <List.Item>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <Tag color="green" style={{ marginRight: 8 }}>{index + 1}</Tag>
                    <span>{recommendation}</span>
                  </div>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AnalysisVisualization;