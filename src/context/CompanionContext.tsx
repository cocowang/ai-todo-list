import React, { createContext, useContext, useState, type ReactNode } from 'react';
import type { Companion } from '../utils/mockData';

// 上下文类型定义
interface CompanionContextType {
  selectedCompanion: Companion | null;
  selectCompanion: (companion: Companion) => void;
  clearSelectedCompanion: () => void;
}

// 创建上下文
const CompanionContext = createContext<CompanionContextType | undefined>(undefined);

// 提供者组件
export const CompanionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // 初始化选中的角色状态
  const [selectedCompanion, setSelectedCompanion] = useState<Companion | null>(null);

  // 选择角色
  const selectCompanion = (companion: Companion) => {
    setSelectedCompanion(companion);
  };

  // 清除选中的角色
  const clearSelectedCompanion = () => {
    setSelectedCompanion(null);
  };

  // 提供上下文值
  return (
    <CompanionContext.Provider value={{
      selectedCompanion,
      selectCompanion,
      clearSelectedCompanion
    }}>
      {children}
    </CompanionContext.Provider>
  );
};

// 自定义钩子
export const useCompanionContext = () => {
  const context = useContext(CompanionContext);
  if (context === undefined) {
    throw new Error('useCompanionContext must be used within a CompanionProvider');
  }
  return context;
};
