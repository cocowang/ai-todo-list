import React, { useState } from 'react';
import { generateInteractionContent, speakText } from '../services/deepseekService';
import {
  Card,
  Button,
  Input,
  Select,
  DatePicker,
  Modal,
  Form,
  Tag,
  Space,
  Checkbox,
  Popconfirm,
  Pagination,
  Spin
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined
} from '@ant-design/icons';
import { useTaskContext } from '../context/TaskContext';
import { useCompanionContext } from '../context/CompanionContext';
import { useTagContext } from '../context/TagContext';
import './TaskManagementPage.scss';
import type { Task } from '../types';


const { Option } = Select;

const TaskManagementPage: React.FC = () => {
  const { tasks, addTask, updateTask, deleteTask } = useTaskContext();
  const { selectedCompanion } = useCompanionContext();
  const { categories, tags } = useTagContext();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  // 分页状态
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10); // 每页显示10个任务
  const [loading, setLoading] = useState(false);
  
  // 根据选中的角色获取对应的形象图片
  const getCompanionImage = () => {
    if (!selectedCompanion) return '/images/judy.png';
    
    switch (selectedCompanion.id) {
      case '1': // 朱迪
        return '/image/mjb3n8ah-ihwfue8.png';
      case '2': // 尼克
        return '/image/mjb3q6ye-6035aoz.png';
      case '3': // 闪电
        return '/image/mjb3qead-mhoifku.png';
      case '4': // 小沪
        return '/image/mjb3qjzm-lu2myup.png';
      default:
        return '/images/judy.png';
    }
  };
  
  // 根据选中的角色获取页面主题颜色
  const getPageTheme = () => {
    if (!selectedCompanion) return '#667eea';
    
    switch (selectedCompanion.id) {
      case '1': // 朱迪 - 蓝色系
        return '#1890ff';
      case '2': // 尼克 - 橙色系
        return '#fa8c16';
      case '3': // 闪电 - 绿色系
        return '#52c41a';
      case '4': // 小沪 - 黄色系
        return '#faad14';
      default:
        return '#667eea';
    }
  };
  
  const companionImage = getCompanionImage();
  const pageTheme = getPageTheme();
  
  // 元气搭档互动内容状态
  const [interactionContent, setInteractionContent] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  
  // 生成互动内容
  const generateInteraction = async () => {
    setIsGenerating(true);
    try {
      // 调用DeepSeek大模型API生成Judy风格的元气搭档互动内容
      const content = await generateInteractionContent('coco');
      setInteractionContent(content);
      // 播放生成的语音内容，使用MiniMax语音合成引擎
      await speakText(content, { 
        voice: 'female-1', // 24岁年轻女性音色
        pitch: 1.4, // 提高音调，符合活力充沛、积极向上的特质，带有适度卡通化特点
        speed: 1.2, // 稍快语速，体现活力
        volume: 1.0 // 正常音量
      });
    } catch (error) {
      console.error('生成互动内容失败:', error);
      const fallbackContent = '今天也是元气满满的一天呀！';
      setInteractionContent(fallbackContent);
      await speakText(fallbackContent, { 
        voice: 'female-1', // 24岁年轻女性音色
        pitch: 1.4, // 提高音调，符合活力充沛、积极向上的特质，带有适度卡通化特点
        speed: 1.2, // 稍快语速，体现活力
        volume: 1.0 // 正常音量
      });
    } finally {
      setIsGenerating(false);
    }
  };
  
  // 页面进入事件监听 - 使用useEffect确保只在组件挂载时执行一次
  React.useEffect(() => {
    // 页面加载完成后300-500毫秒内触发大模型调用
    const delay = Math.floor(Math.random() * 200) + 300; // 300-500毫秒随机延迟
    const timer = setTimeout(() => {
      generateInteraction();
    }, delay);
    
    // 清理定时器
    return () => clearTimeout(timer);
  }, []);
  
  // 确保页面初始加载时有内容显示，避免空白
  React.useEffect(() => {
    if (!interactionContent) {
      setInteractionContent('今天也是元气满满的一天呀！');
    }
  }, [interactionContent]);


  const showModal = (task: Task | null = null) => {
    setEditingTask(task);
    if (task) {
      form.setFieldsValue({
        ...task,
        dueDate: task.dueDate instanceof Date ? task.dueDate : new Date(task.dueDate)
      });
    } else {
      form.resetFields();
    }
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setEditingTask(null);
  };

  const handleOk = () => {
    form.validateFields()
      .then(values => {
        const taskData = {
          ...values,
          dueDate: new Date(values.dueDate)
        };
        if (editingTask) {
          updateTask(editingTask.id, taskData);
        } else {
          addTask({
            ...taskData,
            status: 'todo'
          });
        }
        setIsModalVisible(false);
        setEditingTask(null);
      })
      .catch(errorInfo => {
        console.error('表单验证失败:', errorInfo);
      });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'red';
      case 'medium': return 'orange';
      case 'low': return 'green';
      default: return 'default';
    }
  };

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchText.toLowerCase()) ||
                         task.description.toLowerCase().includes(searchText.toLowerCase()) ||
                         (task.category && task.category.toLowerCase().includes(searchText.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  // 分页逻辑
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedTasks = filteredTasks.slice(startIndex, endIndex);

  // 处理分页变化
  const handlePageChange = (page: number, size?: number) => {
    setLoading(true);
    setCurrentPage(page);
    if (size) {
      setPageSize(size);
    }
    // 模拟网络请求延迟
    setTimeout(() => {
      setLoading(false);
    }, 300);
  };

  return (
    <div className="task-management-page">
      <div className="page-header">
        <h1 className="page-title">任务管理</h1>
        <Button 
          type="primary" 
          icon={<PlusOutlined />}
          onClick={() => showModal()}
          className="add-task-btn"
        >
          添加任务
        </Button>
      </div>

      {/* 筛选和搜索 */}
      <Card className="filter-card">
        <div className="filter-row">
          <div className="filter-item">
            <Input
              placeholder="搜索任务"
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="search-input"
            />
          </div>
          <div className="filter-item">
            <Select
              placeholder="按状态筛选"
              value={statusFilter}
              onChange={setStatusFilter}
              className="filter-select"
            >
              <Option value="all">全部状态</Option>
              <Option value="todo">待办</Option>
              <Option value="in-progress">进行中</Option>
              <Option value="completed">已完成</Option>
              <Option value="overdue">逾期</Option>
            </Select>
          </div>
          <div className="filter-item">
            <Select
              placeholder="按优先级筛选"
              value={priorityFilter}
              onChange={setPriorityFilter}
              className="filter-select"
            >
              <Option value="all">全部优先级</Option>
              <Option value="low">低优先级</Option>
              <Option value="medium">中优先级</Option>
              <Option value="high">高优先级</Option>
            </Select>
          </div>

        </div>
      </Card>

      {/* 主内容区域 */}
      <div className="main-content-wrapper">
        {/* 角色形象 */}
        <div className="companion-image-container">
          <img 
            src={companionImage} 
            alt={selectedCompanion?.name || '搭档'} 
            className="companion-image"
            style={{ 
              filter: `drop-shadow(0 4px 12px ${pageTheme}40)`,
              transition: 'all 0.3s ease'
            }}
          />
          
          {/* 角色主题色圆角卡片 */}
          <div 
            className="character-card"
            style={{ 
              borderLeft: `4px solid ${pageTheme}`
            }}
          >
            <div className="character-card-content">
              {selectedCompanion && (
                <>
                  <h3 style={{ 
                    margin: '0 0 8px 0',
                    color: pageTheme,
                    fontWeight: 600
                  }}>
                    {selectedCompanion.name}
                  </h3>
                  <p style={{ 
                    margin: 0,
                    fontSize: '14px',
                    color: `${pageTheme}CC`,
                    marginBottom: '12px'
                  }}>
                    {selectedCompanion.personality} · {selectedCompanion.occupation}
                  </p>
                  {/* 互动内容 */}
                  <div className="interaction-content">
                    {isGenerating ? (
                      <div className="loading-dots">
                        <span className="dot"></span>
                        <span className="dot"></span>
                        <span className="dot"></span>
                      </div>
                    ) : (
                      <div className="interaction-text">
                        {interactionContent}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
        
        {/* 任务列表 */}
        <Card className="task-list-card">
          <Spin spinning={loading} tip="加载中...">
            {filteredTasks.length > 0 ? (
              <>
                <div className="task-list">
                  {paginatedTasks.map(task => (
                    <Card key={task.id} className="task-item-card">
                      <div className="task-content-wrapper">
                        <div className="task-content">
                          <div className="task-header">
                            <Checkbox
                              checked={task.status === 'completed'}
                              onChange={(e) => {
                                updateTask(task.id, { 
                                  status: e.target.checked ? 'completed' : 'todo'
                                });
                              }}
                            />
                            <div className={`task-title ${task.status === 'completed' ? 'completed' : ''}`}>
                              {task.title}
                            </div>
                            <Tag color={getPriorityColor(task.priority)} className="priority-tag">
                              {task.priority === 'high' ? '高' : task.priority === 'medium' ? '中' : '低'}优先级
                            </Tag>
                          </div>
                          <div className="task-meta">
                            <div className="task-description">{task.description}</div>
                            <div className="task-details">
                              {task.category && (
                                <span className="detail-item">
                                  分类：{task.category}
                                </span>
                              )}
                            </div>
                            {task.tags && task.tags.length > 0 && (
                              <div className="task-tags">
                                {task.tags.map((tag, index) => (
                                  <Tag key={index} color="blue" className="task-tag">
                                    {tag}
                                  </Tag>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="task-actions-container">
                          <div className="task-actions">
                            <Button 
                              type="primary" 
                              size="small"
                              icon={<EditOutlined />}
                              onClick={() => showModal(task)}
                              className="edit-btn"
                            >
                              编辑
                            </Button>
                            <Popconfirm
                              title="确定要删除这个任务吗？"
                              onConfirm={() => deleteTask(task.id)}
                              okText="确定"
                              cancelText="取消"
                            >
                              <Button 
                                danger 
                                size="small"
                                icon={<DeleteOutlined />}
                                className="delete-btn"
                              >
                                删除
                              </Button>
                            </Popconfirm>
                          </div>
                          <div className="task-due-date">
                              截止日期：{new Date(task.dueDate).toLocaleDateString()}
                            </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
                {/* 分页组件 */}
                <div className="pagination-container">
                  <Pagination
                    current={currentPage}
                    pageSize={pageSize}
                    total={filteredTasks.length}
                    onChange={handlePageChange}
                    showSizeChanger
                    pageSizeOptions={['5', '10', '20', '50']}
                    showTotal={(total) => `共 ${total} 个任务`}
                    style={{ marginTop: '20px', textAlign: 'center' }}
                  />
                </div>
              </>
            ) : (
              <div className="empty-state">
                <p>暂无任务</p>
              </div>
            )}
          </Spin>
        </Card>
      </div>

      {/* 添加/编辑任务模态框 */}
      <Modal
        title={editingTask ? "编辑任务" : "添加任务"}
        open={isModalVisible}
        onCancel={handleCancel}
        footer={null}
        className="task-modal"
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{
            status: 'todo',
            priority: 'medium'
          }}
        >
          <Form.Item
            name="title"
            label="任务标题"
            rules={[{ required: true, message: '请输入任务标题' }]}
          >
            <Input placeholder="请输入任务标题" />
          </Form.Item>

          <Form.Item
            name="description"
            label="任务描述"
            rules={[{ required: true, message: '请输入任务描述' }]}
          >
            <Input.TextArea placeholder="请输入任务描述" rows={4} />
          </Form.Item>

          <Form.Item
            name="status"
            label="任务状态"
          >
            <Select>
              <Option value="todo">待办</Option>
              <Option value="in-progress">进行中</Option>
              <Option value="completed">已完成</Option>
              <Option value="overdue">逾期</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="priority"
            label="任务优先级"
          >
            <Select>
              <Option value="low">低优先级</Option>
              <Option value="medium">中优先级</Option>
              <Option value="high">高优先级</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="dueDate"
            label="截止日期"
            rules={[{ required: true, message: '请选择截止日期' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="category"
            label="任务分类"
          >
            <Select placeholder="请选择分类">
              {categories.map(category => (
                <Option key={category.id} value={category.name}>{category.name}</Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="tags"
            label="任务标签"
          >
            <Select placeholder="请选择标签" mode="multiple" allowClear>
              {tags.map(tag => (
                <Option key={tag.id} value={tag.name}>{tag.name}</Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item className="form-actions">
            <Space>
              <Button onClick={handleCancel}>取消</Button>
              <Button type="primary" onClick={handleOk}>
                {editingTask ? "保存修改" : "添加任务"}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default TaskManagementPage;
