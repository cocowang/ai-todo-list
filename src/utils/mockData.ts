// 直接在文件中定义User类型
interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  avatar: string;
  createdAt: Date;
  updatedAt: Date;
}

// 直接在文件中定义Task类型，与types/index.ts保持一致
interface Task {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'completed' | 'overdue';
  priority: 'low' | 'medium' | 'high';
  dueDate: Date;
  category?: string;
  tags: string[];
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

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
}

// 直接在文件中定义Companion类型
export interface Companion {
  id: string;
  name: string;
  avatar: string;
  gender: string;
  age: number;
  occupation: string;
  personality: string;
  specialties: string[];
  background: string;
  interactionStyle: string;
}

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

// 直接在文件中定义StatisticsData类型
interface StatisticsData {
  weeklyCompletionRate: number;
  averageCompletionTime: number;
  mostProductiveDay: string;
  thisWeekTotalTasks: number;
  taskStatusCount: {
    todo: number;
    inProgress: number;
    completed: number;
    total: number;
  };
}

// 模拟用户数据
export const mockUser: User = {
  id: '1',
  username: '元气用户',
  email: 'user@example.com',
  password: 'hashedpassword123',
  avatar: 'https://via.placeholder.com/100',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01')
};

// 模拟任务数据
export const mockTasks: Task[] = [
  {
    id: '1',
    title: '完成需求文档',
    description: '编写完整的需求文档，包括功能需求、非功能需求和技术架构',
    status: 'completed',
    priority: 'high',
    dueDate: new Date('2024-01-15'),
    category: '工作',
    tags: ['工作', '文档'],
    userId: '1',
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-01-14')
  },
  {
    id: '2',
    title: '设计UI原型',
    description: '根据需求文档设计UI原型，包括页面布局和交互流程',
    status: 'in-progress',
    priority: 'high',
    dueDate: new Date('2024-01-20'),
    category: '设计',
    tags: ['设计', 'UI'],
    userId: '1',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-17')
  },
  {
    id: '3',
    title: '开发前端组件',
    description: '开发页面所需的前端组件，确保组件的可复用性和可维护性',
    status: 'todo',
    priority: 'medium',
    dueDate: new Date('2024-01-25'),
    category: '开发',
    tags: ['开发', '前端'],
    userId: '1',
    createdAt: new Date('2024-01-18'),
    updatedAt: new Date('2024-01-18')
  },
  {
    id: '4',
    title: '集成后端API',
    description: '将前端组件与后端API进行集成，确保数据的正常传输和展示',
    status: 'todo',
    priority: 'medium',
    dueDate: new Date('2024-01-30'),
    category: '开发',
    tags: ['开发', 'API'],
    userId: '1',
    createdAt: new Date('2024-01-19'),
    updatedAt: new Date('2024-01-19')
  },
  {
    id: '5',
    title: '测试系统功能',
    description: '对系统的各项功能进行全面测试，确保系统的稳定性和可靠性',
    status: 'todo',
    priority: 'low',
    dueDate: new Date('2024-02-05'),
    category: '测试',
    tags: ['测试', 'QA'],
    userId: '1',
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date('2024-01-20')
  }
];

// 模拟虚拟人物数据
export const mockCompanions: Companion[] = [
  {
    id: '1',
    name: '朱迪',
    avatar: '/image/mjb36db3-3rundqr.png',
    gender: '女',
    age: 24,
    occupation: '警官',
    personality: '精明高效',
    specialties: ['任务拆解', '拒绝拖延'],
    background: '来自动物城的兔子警官，勇敢坚韧，追求正义',
    interactionStyle: '直接、鼓励型'
  },
  {
    id: '2',
    name: '尼克',
    avatar: '/image/mjb36jz0-hxospys.png',
    gender: '男',
    age: 32,
    occupation: '狡猾的狐狸',
    personality: '智慧灵活',
    specialties: ['快速锁定任务', '解决问题'],
    background: '动物城的狐狸，聪明机智，擅长解决各种问题',
    interactionStyle: '幽默、引导型'
  },
  {
    id: '3',
    name: '闪电',
    avatar: '/image/mjb36rs4-3n25ixi.png',
    gender: '男',
    age: 45,
    occupation: '车管所职员',
    personality: '慢节奏',
    specialties: ['清晰规划', '注重细节'],
    background: '动物城车管所的树懒，做事慢条斯理，但非常仔细',
    interactionStyle: '缓慢、耐心型'
  },
  {
    id: '4',
    name: '小沪',
    avatar: '/image/mjb375sj-i21sqwb.png',
    gender: '男',
    age: 10,
    occupation: '宇航员',
    personality: '元气满满',
    specialties: ['实时充电', '高效不掉线'],
    background: '来自未来的小宇航员，充满活力和好奇心',
    interactionStyle: '活泼、陪伴型'
  }
];

// 模拟模型配置数据
export const mockModelConfig: ModelConfig = {
  id: '1',
  userId: '1',
  apiKey: 'sk-example1234567890',
  temperature: 0.7,
  maxTokens: 2000,
  systemPrompt: '你是一个专业的任务管理助手，请根据用户的任务数据提供有价值的分析和建议。',
  modelVersion: 'v1.0',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01')
};

// 模拟统计数据
export const mockStatisticsData: StatisticsData = {
  weeklyCompletionRate: 85,
  averageCompletionTime: 6.5,
  mostProductiveDay: '周三',
  thisWeekTotalTasks: 12,
  taskStatusCount: {
    todo: 3,
    inProgress: 2,
    completed: 7,
    total: 12
  }
};

// 模拟分析报告数据
export const mockAnalysisReports: AnalysisReport[] = [
  {
    id: '1',
    userId: '1',
    timeRange: {
      start: new Date('2024-01-01'),
      end: new Date('2024-01-15')
    },
    dataType: '所有任务',
    reportContent: '根据您过去两周的任务数据，您的任务完成率达到了85%，表现非常出色！您的平均任务完成时间为6.5小时，比预期时间提前了15%。您在周三的工作效率最高，完成了4个任务。建议您继续保持周三的工作节奏，并尝试在其他工作日也应用类似的工作方式。',
    createdAt: new Date('2024-01-16')
  },
  {
    id: '2',
    userId: '1',
    timeRange: {
      start: new Date('2023-12-16'),
      end: new Date('2024-01-01')
    },
    dataType: '所有任务',
    reportContent: '根据您过去两周的任务数据，您的任务完成率为78%，还有提升空间。您的平均任务完成时间为8小时，与预期时间持平。您在周四的工作效率最高，完成了3个任务。建议您分析一下未完成任务的原因，并尝试优化您的任务规划方式。',
    createdAt: new Date('2024-01-02')
  }
];
