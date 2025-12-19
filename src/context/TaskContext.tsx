import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { useAuth } from './AuthContext';
import type { Task } from '../types';

interface TaskContextType {
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  completeTask: (id: string) => void;
  getTasksByStatus: (status: Task['status']) => Task[];
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

// 为不同用户生成唯一的存储键
const getTaskStorageKey = (userId: string): string => {
  return `energy-task-management-tasks-${userId}`;
};

export const TaskProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);

  // 当用户变化时，加载对应用户的任务
  useEffect(() => {
    if (user) {
      const storageKey = getTaskStorageKey(user.id);
      const savedTasks = localStorage.getItem(storageKey);
      if (savedTasks) {
        try {
          const parsedTasks = JSON.parse(savedTasks);
          setTasks(parsedTasks.map((task: any) => ({
            ...task,
            createdAt: new Date(task.createdAt),
            updatedAt: new Date(task.updatedAt),
            dueDate: new Date(task.dueDate)
          })));
        } catch (error) {
          console.error('Failed to parse tasks from localStorage:', error);
          setTasks([]);
        }
      } else {
        setTasks([]);
      }
    } else {
      setTasks([]);
    }
  }, [user]);

  // 保存任务到本地存储
  useEffect(() => {
    if (user) {
      const storageKey = getTaskStorageKey(user.id);
      localStorage.setItem(storageKey, JSON.stringify(tasks));
    }
  }, [tasks, user]);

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
      getTasksByStatus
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
