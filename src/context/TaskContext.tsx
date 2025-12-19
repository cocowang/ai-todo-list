import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { useAuth } from './AuthContext';
import type { Task } from '../types';
import { safeStorage, getUserStorageKey } from '../utils/storage';

interface TaskContextType {
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  completeTask: (id: string) => void;
  getTasksByStatus: (status: Task['status']) => Task[];
  backupTasks: () => boolean;
  restoreTasks: () => boolean;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export const TaskProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);

  // 当用户变化时，加载对应用户的任务
  useEffect(() => {
    if (user) {
      const storageKey = getUserStorageKey(user.id, 'tasks');
      const savedTasks = safeStorage.get<Task[]>(storageKey, []);
      
      // 处理日期对象的转换
      const parsedTasks = savedTasks.map((task: any) => ({
        ...task,
        createdAt: new Date(task.createdAt),
        updatedAt: new Date(task.updatedAt),
        dueDate: new Date(task.dueDate)
      }));
      
      setTasks(parsedTasks);
    } else {
      setTasks([]);
    }
  }, [user]);

  // 保存任务到本地存储
  useEffect(() => {
    if (user) {
      const storageKey = getUserStorageKey(user.id, 'tasks');
      safeStorage.set(storageKey, tasks);
    }
  }, [tasks, user]);

  // 备份任务数据
  const backupTasks = (): boolean => {
    if (!user) return false;
    const storageKey = getUserStorageKey(user.id, 'tasks');
    return safeStorage.backup(storageKey);
  };

  // 恢复任务数据
  const restoreTasks = (): boolean => {
    if (!user) return false;
    const storageKey = getUserStorageKey(user.id, 'tasks');
    const success = safeStorage.restore(storageKey);
    if (success) {
      // 重新加载数据
      const savedTasks = safeStorage.get<Task[]>(storageKey, []);
      const parsedTasks = savedTasks.map((task: any) => ({
        ...task,
        createdAt: new Date(task.createdAt),
        updatedAt: new Date(task.updatedAt),
        dueDate: new Date(task.dueDate)
      }));
      setTasks(parsedTasks);
    }
    return success;
  };

  const addTask = (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => {
    if (!user) {
      console.error('Cannot add task without user');
      return;
    }
    
    const newTask: Task = {
      ...task,
      id: `task-${Date.now()}`,
      userId: user.id,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    setTasks([...tasks, newTask]);
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    if (!user) {
      console.error('Cannot update task without user');
      return;
    }
    
    setTasks(tasks.map(task => 
      task.id === id && task.userId === user.id 
        ? { ...task, ...updates, updatedAt: new Date() } 
        : task
    ));
  };

  const deleteTask = (id: string) => {
    if (!user) {
      console.error('Cannot delete task without user');
      return;
    }
    
    setTasks(tasks.filter(task => 
      task.id !== id || task.userId !== user.id
    ));
  };

  const completeTask = (id: string) => {
    if (!user) {
      console.error('Cannot complete task without user');
      return;
    }
    
    setTasks(tasks.map(task => 
      task.id === id && task.userId === user.id 
        ? { ...task, status: 'completed', updatedAt: new Date() } 
        : task
    ));
  };

  const getTasksByStatus = (status: Task['status']) => {
    if (!user) {
      return [];
    }
    
    return tasks.filter(task => 
      task.status === status && task.userId === user.id
    );
  };

  return (
    <TaskContext.Provider value={{ 
      tasks, 
      addTask, 
      updateTask, 
      deleteTask, 
      completeTask,
      getTasksByStatus,
      backupTasks,
      restoreTasks
    }}>
      {children}
    </TaskContext.Provider>
  );
};

export const useTaskContext = () => {
  const context = useContext(TaskContext);
  if (context === undefined) {
    throw new Error('useTaskContext must be used within a TaskProvider');
  }
  return context;
};
