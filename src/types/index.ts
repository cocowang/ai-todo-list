// 用户模型
export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  avatar: string;
  createdAt: Date;
  updatedAt: Date;
}

// 任务模型
export interface Task {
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

// 虚拟人物模型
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

// 模型配置模型
export interface ModelConfig {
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

// 统计数据模型
export interface StatisticsData {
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

// 分析报告模型
export interface AnalysisReport {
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
