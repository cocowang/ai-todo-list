import React, { useState, useEffect } from 'react';
import { Card, Button, DatePicker, Select, List, Tag, Space, Row, Col, Divider } from 'antd';
import type { Dayjs } from 'dayjs';
import { 
  PlayCircleOutlined, 
  HistoryOutlined, 
  DownloadOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import { useTaskContext } from '../context/TaskContext';
import { mockAnalysisReports } from '../utils/mockData';
import { analyzeTasksWithDeepSeek } from '../services/deepseekService';
import type { DeepSeekAnalysisResult } from '../services/deepseekService';
import AnalysisVisualization from '../components/AnalysisVisualization';
import './AnalysisPage.scss';

// 直接在文件中定义AnalysisReport类型
interface AnalysisReport {
  id: string;
  userId: string;
  timeRange: {
    start: Date;
    end: Date;
  };
  dataType: string;
  reportContent: string;
  createdAt: Date;
  analysisResult?: DeepSeekAnalysisResult;
}

const { RangePicker } = DatePicker;
const { Option } = Select;

const AnalysisPage: React.FC = () => {
  const { tasks } = useTaskContext();
  const [timeRange, setTimeRange] = useState<[Dayjs | null, Dayjs | null]>([null, null]);
  const [dataType, setDataType] = useState<string>('all');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeReport, setActiveReport] = useState<AnalysisReport | null>(null);
  const [analysisResult, setAnalysisResult] = useState<DeepSeekAnalysisResult | null>(null);
  const [analysisReports, setAnalysisReports] = useState<AnalysisReport[]>(mockAnalysisReports);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    
    try {
      // 设置默认时间范围
      const startDate = timeRange[0]?.toDate() || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const endDate = timeRange[1]?.toDate() || new Date();

      // 筛选符合条件的任务
      const filteredTasks = tasks.filter(task => {
        const isInTimeRange = task.createdAt >= startDate && task.createdAt <= endDate;
        const matchesDataType = dataType === 'all' || 
          (dataType === 'work' && task.tags.includes('工作')) ||
          (dataType === 'personal' && task.tags.includes('个人')) ||
          (dataType === 'high-priority' && task.priority === 'high') ||
          (dataType === 'low-priority' && task.priority === 'low');
        return isInTimeRange && matchesDataType;
      });

      // 调用DeepSeek API进行分析
      const result = await analyzeTasksWithDeepSeek(filteredTasks, { start: startDate, end: endDate }, dataType);
      
      setAnalysisResult(result);
      
      // 创建新的分析报告
      const newReport: AnalysisReport = {
        id: `report-${Date.now()}`,
        userId: '1',
        timeRange: { start: startDate, end: endDate },
        dataType,
        reportContent: result.summary,
        createdAt: new Date(),
        analysisResult: result
      };
      
      // 更新分析报告列表
      setAnalysisReports(prev => [newReport, ...prev]);
      setActiveReport(newReport);
    } catch (error) {
      console.error('分析失败:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 当选择历史报告时，更新分析结果
  useEffect(() => {
    if (activeReport?.analysisResult) {
      setAnalysisResult(activeReport.analysisResult);
    }
  }, [activeReport]);

  return (
    <div className="analysis-page">
      <h1 className="page-title">任务分析</h1>
      
      {/* 数据选择区域 */}
      <Card className="data-selection-card">
        <div className="data-selection-header">
          <h2 className="section-title">数据选择</h2>
        </div>
        <div className="data-selection-content">
          <Space wrap className="selection-controls">
            <div className="selection-item">
              <div className="item-label">选择分析时间范围</div>
              <RangePicker 
                value={timeRange} 
                onChange={(dates) => setTimeRange(dates as [Dayjs | null, Dayjs | null])} 
                className="range-picker"
              />
            </div>
            <div className="selection-item">
              <div className="item-label">选择分析数据类型</div>
              <Select
                value={dataType}
                onChange={setDataType}
                className="data-type-select"
              >
                <Option value="all">所有任务</Option>
                <Option value="work">工作任务</Option>
                <Option value="personal">个人任务</Option>
                <Option value="high-priority">高优先级任务</Option>
                <Option value="low-priority">低优先级任务</Option>
              </Select>
            </div>
            <Button 
              type="primary" 
              icon={isAnalyzing ? <ReloadOutlined spin /> : <PlayCircleOutlined />}
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className="analyze-btn"
            >
              {isAnalyzing ? '分析中...' : '开始分析'}
            </Button>
          </Space>
        </div>
      </Card>

      <Divider />

      {/* 分析结果可视化 */}
      {analysisResult && (
        <div className="analysis-result-section">
          <AnalysisVisualization analysisResult={analysisResult} />
        </div>
      )}

      {/* 分析报告区域 */}
      <div className="reports-section">
        <Row gutter={[24, 24]}>
          {/* 历史分析记录 */}
          <Col xs={24} md={8}>
            <Card className="history-reports-card">
              <div className="card-header">
                <h2 className="section-title">历史分析记录</h2>
              </div>
              <List
                dataSource={analysisReports}
                renderItem={report => (
                  <List.Item
                    className={`report-item ${activeReport?.id === report.id ? 'active' : ''}`}
                    onClick={() => setActiveReport(report)}
                  >
                    <div className="report-item-content">
                      <div className="report-title">
                        <HistoryOutlined className="report-icon" />
                        <span>{report.dataType}分析报告</span>
                      </div>
                      <div className="report-date">
                        {report.timeRange.start.toLocaleDateString()} - {report.timeRange.end.toLocaleDateString()}
                      </div>
                      <div className="report-created">
                        创建于：{report.createdAt.toLocaleDateString()}
                      </div>
                    </div>
                  </List.Item>
                )}
              />
            </Card>
          </Col>

          {/* 分析报告详情 */}
          <Col xs={24} md={16}>
            <Card className="report-detail-card">
              <div className="card-header">
                <h2 className="section-title">分析报告详情</h2>
                {activeReport && (
                  <Button 
                    type="primary" 
                    icon={<DownloadOutlined />}
                    className="download-btn"
                  >
                    下载报告
                  </Button>
                )}
              </div>
              {activeReport ? (
                <div className="report-content">
                  <div className="report-header-info">
                    <div className="report-meta">
                      <Tag color="blue" className="report-type-tag">
                        {activeReport.dataType}
                      </Tag>
                      <span className="report-time-range">
                        时间范围：{activeReport.timeRange.start.toLocaleDateString()} - {activeReport.timeRange.end.toLocaleDateString()}
                      </span>
                    </div>
                    <div className="report-created-date">
                      创建于：{activeReport.createdAt.toLocaleDateString()}
                    </div>
                  </div>
                  <div className="report-body">
                    <p className="report-text">{activeReport.reportContent}</p>
                    {activeReport.analysisResult && (
                      <div style={{ marginTop: 24 }}>
                        <h3 style={{ marginBottom: 16, fontSize: 18, fontWeight: 600 }}>详细分析结果</h3>
                        <div className="analysis-result-summary">
                          <Row gutter={[16, 16]}>
                            <Col xs={12} sm={6}>
                              <div className="summary-item">
                                <div className="summary-label">完成率</div>
                                <div className="summary-value">{activeReport.analysisResult.completionRate}%</div>
                              </div>
                            </Col>
                            <Col xs={12} sm={6}>
                              <div className="summary-item">
                                <div className="summary-label">平均完成时间</div>
                                <div className="summary-value">{activeReport.analysisResult.averageCompletionTime}小时</div>
                              </div>
                            </Col>
                            <Col xs={12} sm={6}>
                              <div className="summary-item">
                                <div className="summary-label">最高效工作日</div>
                                <div className="summary-value">{activeReport.analysisResult.mostProductiveDay}</div>
                              </div>
                            </Col>
                            <Col xs={12} sm={6}>
                              <div className="summary-item">
                                <div className="summary-label">任务总数</div>
                                <div className="summary-value">
                                  {activeReport.analysisResult.taskDistribution.status.todo +
                                   activeReport.analysisResult.taskDistribution.status.inProgress +
                                   activeReport.analysisResult.taskDistribution.status.completed +
                                   activeReport.analysisResult.taskDistribution.status.overdue}
                                </div>
                              </div>
                            </Col>
                          </Row>
                          
                          {/* 建议列表 */}
                          <div style={{ marginTop: 24 }}>
                            <h4 style={{ marginBottom: 12, fontSize: 16, fontWeight: 500 }}>改进建议</h4>
                            <ul style={{ paddingLeft: 20 }}>
                              {activeReport.analysisResult.recommendations.map((recommendation, index) => (
                                <li key={index} style={{ marginBottom: 8, lineHeight: 1.6 }}>
                                  {index + 1}. {recommendation}
                                </li>
                              ))}
                            </ul>
                          </div>
                          
                          {/* 洞察列表 */}
                          <div style={{ marginTop: 16 }}>
                            <h4 style={{ marginBottom: 12, fontSize: 16, fontWeight: 500 }}>关键洞察</h4>
                            <ul style={{ paddingLeft: 20 }}>
                              {activeReport.analysisResult.insights.map((insight, index) => (
                                <li key={index} style={{ marginBottom: 8, lineHeight: 1.6 }}>
                                  {index + 1}. {insight}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="empty-report">
                  <p>请选择或生成一份分析报告</p>
                </div>
              )}
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default AnalysisPage;
