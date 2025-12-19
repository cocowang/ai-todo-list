import React from 'react';
import { Card, Statistic, List, Button, Tag, Row, Col } from 'antd';
import { 
  ClockCircleOutlined, 
  CheckCircleOutlined, 
  LoadingOutlined, 
  CalendarOutlined
} from '@ant-design/icons';
import { useTaskContext } from '../context/TaskContext';
import { useTagContext } from '../context/TagContext';
import { mockStatisticsData } from '../utils/mockData';
import './HomePage.scss';



const HomePage: React.FC = () => {
  const { tasks, completeTask } = useTaskContext();
  const { tags } = useTagContext();
  const statisticsData = mockStatisticsData;

  // 获取标签对象
  const getTagById = (id: string) => {
    return tags.find(tag => tag.id === id);
  };

  // 计算任务状态数量
  const taskStatusCount = {
    todo: tasks.filter(task => task.status === 'todo').length,
    inProgress: tasks.filter(task => task.status === 'in-progress').length,
    completed: tasks.filter(task => task.status === 'completed').length,
    total: tasks.length
  };

  // 获取即将到期的任务（按截止日期排序）
  const upcomingTasks = tasks
    .filter(task => task.status !== 'completed' && task.dueDate >= new Date())
    .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime())
    .slice(0, 5);

  // 获取优先级标签颜色
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'red';
      case 'medium':
        return 'orange';
      case 'low':
        return 'green';
      default:
        return 'default';
    }
  };

  return (
    <div className="home-page">
      <h1 className="page-title">欢迎回来！</h1>
      
      {/* 任务概览卡片 */}
      <Row gutter={[16, 16]} className="stats-row">
        <Col xs={24} sm={12} md={6}>
          <Card className="stat-card todo-card">
            <Statistic
              title="待办任务"
              value={taskStatusCount.todo}
              prefix={<ClockCircleOutlined />}
              styles={{ content: { color: '#667eea' } }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="stat-card in-progress-card">
            <Statistic
              title="进行中"
              value={taskStatusCount.inProgress}
              prefix={<LoadingOutlined />}
              styles={{ content: { color: '#f093fb' } }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="stat-card completed-card">
            <Statistic
              title="已完成"
              value={taskStatusCount.completed}
              prefix={<CheckCircleOutlined />}
              styles={{ content: { color: '#4facfe' } }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card className="stat-card total-card">
            <Statistic
              title="总任务数"
              value={taskStatusCount.total}
              prefix={<CalendarOutlined />}
              styles={{ content: { color: '#764ba2' } }}
            />
          </Card>
        </Col>
      </Row>

      {/* 待办提醒和近期统计 */}
      <Row gutter={[16, 16]} className="main-content">
        {/* 待办提醒 */}
        <Col xs={24} md={12}>
          <Card title="待办提醒" className="content-card">
            {upcomingTasks.length > 0 ? (
              <List
                dataSource={upcomingTasks}
                renderItem={task => (
                  <List.Item
                    actions={[
                      <Button 
                        type="primary" 
                        size="small"
                        onClick={() => completeTask(task.id)}
                      >
                        完成
                      </Button>
                    ]}
                  >
                    <List.Item.Meta
                      title={
                        <div className="task-title">
                          {task.title}
                          <Tag color={getPriorityColor(task.priority)} className="priority-tag">
                            {task.priority === 'high' ? '高' : task.priority === 'medium' ? '中' : '低'}优先级
                          </Tag>
                        </div>
                      }
                      description={
                        <div className="task-description">
                          <p>{task.description}</p>
                          <p className="due-date">
                            <CalendarOutlined /> 截止日期：{task.dueDate.toLocaleDateString()}
                          </p>
                          <div className="task-tags">
                            {task.tags.map(tagId => {
                              const tag = getTagById(tagId);
                              return tag ? (
                                <Tag key={tag.id} color={tag.color} className="task-tag">
                                  {tag.name}
                                </Tag>
                              ) : null;
                            })}
                          </div>
                        </div>
                      }
                    />
                  </List.Item>
                )}
              />
            ) : (
              <div className="empty-state">
                <p>暂无待办任务</p>
              </div>
            )}
          </Card>
        </Col>

        {/* 近期统计数据 */}
        <Col xs={24} md={12}>
          <Card title="近期统计" className="content-card">
            <Row gutter={[16, 16]}>
              <Col xs={12}>
                <Card className="mini-stat-card">
                  <Statistic
                    title="周完成率"
                    value={statisticsData.weeklyCompletionRate}
                    suffix="%"
                    styles={{ content: { color: '#667eea' } }}
                  />
                </Card>
              </Col>
              <Col xs={12}>
                <Card className="mini-stat-card">
                  <Statistic
                    title="平均完成时间"
                    value={statisticsData.averageCompletionTime}
                    suffix="小时"
                    styles={{ content: { color: '#f093fb' } }}
                  />
                </Card>
              </Col>
              <Col xs={12}>
                <Card className="mini-stat-card">
                  <Statistic
                    title="最高效工作日"
                    value={statisticsData.mostProductiveDay}
                    styles={{ content: { color: '#4facfe' } }}
                  />
                </Card>
              </Col>
              <Col xs={12}>
                <Card className="mini-stat-card">
                  <Statistic
                    title="本周总任务数"
                    value={statisticsData.thisWeekTotalTasks}
                    styles={{ content: { color: '#764ba2' } }}
                  />
                </Card>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default HomePage;
