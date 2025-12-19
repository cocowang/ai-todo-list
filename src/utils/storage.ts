// 存储工具类，提供安全的数据存储、备份和恢复功能

// 存储操作类型
type StorageOperation = 'get' | 'set' | 'remove' | 'clear' | 'backup' | 'restore';

// 存储配置接口
interface StorageConfig {
  prefix: string;
  backupInterval?: number; // 自动备份间隔（毫秒）
  maxBackups?: number; // 最大备份数量
}

// 存储日志接口
interface StorageLog {
  timestamp: number;
  operation: StorageOperation;
  key: string;
  success: boolean;
  error?: string;
  details?: any;
}

// 默认配置
const DEFAULT_CONFIG: StorageConfig = {
  prefix: 'energy-task-management',
  backupInterval: 30 * 60 * 1000, // 30分钟
  maxBackups: 5
};

class SafeStorage {
  private config: StorageConfig;
  private logs: StorageLog[] = [];
  private backupTimer: number | null = null;

  constructor(config?: Partial<StorageConfig>) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.initAutoBackup();
  }

  // 初始化自动备份
  private initAutoBackup(): void {
    if (this.config.backupInterval) {
      this.backupTimer = window.setInterval(() => {
        this.backupAllData();
      }, this.config.backupInterval);
    }
  }

  // 生成带前缀的存储键
  private getPrefixedKey(key: string): string {
    return `${this.config.prefix}-${key}`;
  }

  // 生成备份键
  private getBackupKey(key: string, timestamp: number): string {
    return `${this.getPrefixedKey(key)}-backup-${timestamp}`;
  }

  // 记录日志
  private log(operation: StorageOperation, key: string, success: boolean, error?: string, details?: any): void {
    const log: StorageLog = {
      timestamp: Date.now(),
      operation,
      key,
      success,
      error,
      details
    };
    this.logs.push(log);
    // 只保留最近100条日志
    if (this.logs.length > 100) {
      this.logs.shift();
    }
    // 开发环境下打印日志
    if (import.meta.env.MODE === 'development') {
      console[success ? 'log' : 'error'](`[Storage] ${operation.toUpperCase()} ${key}: ${success ? 'SUCCESS' : 'FAILED'}`, details || error);
    }
  }

  // 检查存储可用性
  private checkStorageAvailability(): boolean {
    try {
      const testKey = this.getPrefixedKey('test');
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);
      return true;
    } catch (error) {
      this.log('get', 'storage-check', false, 'Storage unavailable', error);
      return false;
    }
  }

  // 获取存储数据
  get<T>(key: string, defaultValue: T): T {
    const prefixedKey = this.getPrefixedKey(key);
    try {
      if (!this.checkStorageAvailability()) {
        return defaultValue;
      }

      const item = localStorage.getItem(prefixedKey);
      if (item === null) {
        return defaultValue;
      }

      const parsed = JSON.parse(item);
      this.log('get', prefixedKey, true, undefined, { value: parsed });
      return parsed;
    } catch (error) {
      this.log('get', prefixedKey, false, 'Failed to parse data', error);
      return defaultValue;
    }
  }

  // 设置存储数据
  set<T>(key: string, value: T): boolean {
    const prefixedKey = this.getPrefixedKey(key);
    try {
      if (!this.checkStorageAvailability()) {
        return false;
      }

      const serialized = JSON.stringify(value);
      localStorage.setItem(prefixedKey, serialized);
      this.log('set', prefixedKey, true, undefined, { value });
      return true;
    } catch (error) {
      this.log('set', prefixedKey, false, 'Failed to serialize or store data', error);
      return false;
    }
  }

  // 移除存储数据
  remove(key: string): boolean {
    const prefixedKey = this.getPrefixedKey(key);
    try {
      if (!this.checkStorageAvailability()) {
        return false;
      }

      localStorage.removeItem(prefixedKey);
      this.log('remove', prefixedKey, true);
      return true;
    } catch (error) {
      this.log('remove', prefixedKey, false, 'Failed to remove data', error);
      return false;
    }
  }

  // 清空存储数据
  clear(): boolean {
    try {
      if (!this.checkStorageAvailability()) {
        return false;
      }

      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(this.config.prefix)) {
          keysToRemove.push(key);
        }
      }

      keysToRemove.forEach(key => localStorage.removeItem(key));
      this.log('clear', 'all', true);
      return true;
    } catch (error) {
      this.log('clear', 'all', false, 'Failed to clear data', error);
      return false;
    }
  }

  // 备份单个数据
  backup(key: string): boolean {
    const prefixedKey = this.getPrefixedKey(key);
    try {
      if (!this.checkStorageAvailability()) {
        return false;
      }

      const data = localStorage.getItem(prefixedKey);
      if (!data) {
        return false;
      }

      const timestamp = Date.now();
      const backupKey = this.getBackupKey(key, timestamp);
      localStorage.setItem(backupKey, data);
      
      // 清理旧备份
      this.cleanupOldBackups(key);
      
      this.log('backup', prefixedKey, true, undefined, { backupKey });
      return true;
    } catch (error) {
      this.log('backup', prefixedKey, false, 'Failed to backup data', error);
      return false;
    }
  }

  // 备份所有数据
  backupAllData(): boolean {
    try {
      if (!this.checkStorageAvailability()) {
        return false;
      }

      const keysToBackup: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(this.config.prefix) && !key.includes('-backup-')) {
          keysToBackup.push(key.replace(`${this.config.prefix}-`, ''));
        }
      }

      keysToBackup.forEach(key => this.backup(key));
      this.log('backup', 'all', true);
      return true;
    } catch (error) {
      this.log('backup', 'all', false, 'Failed to backup all data', error);
      return false;
    }
  }

  // 恢复单个数据
  restore(key: string, timestamp?: number): boolean {
    const prefixedKey = this.getPrefixedKey(key);
    try {
      if (!this.checkStorageAvailability()) {
        return false;
      }

      let backupKey: string | null = null;
      if (timestamp) {
        backupKey = this.getBackupKey(key, timestamp);
      } else {
        // 查找最新备份
        const backupKeys: { key: string; timestamp: number }[] = [];
        for (let i = 0; i < localStorage.length; i++) {
          const storageKey = localStorage.key(i);
          if (storageKey && storageKey.startsWith(`${this.getPrefixedKey(key)}-backup-`)) {
            const backupTimestamp = parseInt(storageKey.split('-backup-')[1]);
            backupKeys.push({ key: storageKey, timestamp: backupTimestamp });
          }
        }

        if (backupKeys.length === 0) {
          return false;
        }

        // 按时间戳降序排序，获取最新备份
        backupKeys.sort((a, b) => b.timestamp - a.timestamp);
        backupKey = backupKeys[0].key;
      }

      const backupData = localStorage.getItem(backupKey);
      if (backupData) {
        localStorage.setItem(prefixedKey, backupData);
        this.log('restore', prefixedKey, true, undefined, { backupKey });
        return true;
      }
      return false;
    } catch (error) {
      this.log('restore', prefixedKey, false, 'Failed to restore data', error);
      return false;
    }
  }

  // 清理旧备份
  private cleanupOldBackups(key: string): void {
    const backupKeys: { key: string; timestamp: number }[] = [];
    const baseBackupKey = this.getPrefixedKey(key);

    for (let i = 0; i < localStorage.length; i++) {
      const storageKey = localStorage.key(i);
      if (storageKey && storageKey.startsWith(`${baseBackupKey}-backup-`)) {
        const backupTimestamp = parseInt(storageKey.split('-backup-')[1]);
        backupKeys.push({ key: storageKey, timestamp: backupTimestamp });
      }
    }

    // 按时间戳降序排序
    backupKeys.sort((a, b) => b.timestamp - a.timestamp);

    // 删除超出最大数量的旧备份
    if (backupKeys.length > this.config.maxBackups!) {
      const backupsToDelete = backupKeys.slice(this.config.maxBackups!);
      backupsToDelete.forEach(backup => {
        localStorage.removeItem(backup.key);
      });
    }
  }

  // 获取存储键列表
  getKeys(): string[] {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(this.config.prefix)) {
        keys.push(key);
      }
    }
    return keys;
  }

  // 获取备份列表
  getBackups(key: string): { timestamp: number; key: string }[] {
    const backups: { timestamp: number; key: string }[] = [];
    const baseBackupKey = this.getPrefixedKey(key);

    for (let i = 0; i < localStorage.length; i++) {
      const storageKey = localStorage.key(i);
      if (storageKey && storageKey.startsWith(`${baseBackupKey}-backup-`)) {
        const backupTimestamp = parseInt(storageKey.split('-backup-')[1]);
        backups.push({ timestamp: backupTimestamp, key: storageKey });
      }
    }

    // 按时间戳降序排序
    return backups.sort((a, b) => b.timestamp - a.timestamp);
  }

  // 获取存储使用情况
  getUsage(): {
    used: number;
    available: number;
    percentage: number;
  } {
    try {
      const used = new Blob(Object.values(localStorage)).size;
      const available = 5 * 1024 * 1024; // 5MB 默认限制
      return {
        used,
        available,
        percentage: Math.min((used / available) * 100, 100)
      };
    } catch (error) {
      return {
        used: 0,
        available: 5 * 1024 * 1024,
        percentage: 0
      };
    }
  }

  // 获取日志
  getLogs(limit: number = 100): StorageLog[] {
    return this.logs.slice(-limit);
  }

  // 清除日志
  clearLogs(): void {
    this.logs = [];
  }

  // 销毁实例，清理定时器
  destroy(): void {
    if (this.backupTimer) {
      clearInterval(this.backupTimer);
      this.backupTimer = null;
    }
  }
}

// 创建全局实例
export const safeStorage = new SafeStorage();

// 工具函数：获取用户特定的存储键
export const getUserStorageKey = (userId: string, dataType: string): string => {
  return `${dataType}-${userId}`;
};

// 工具函数：安全的数据序列化
export const safeStringify = <T>(data: T): string => {
  try {
    return JSON.stringify(data);
  } catch (error) {
    console.error('Failed to stringify data:', error);
    return '{}';
  }
};

// 工具函数：安全的数据解析
export const safeParse = <T>(str: string, defaultValue: T): T => {
  try {
    return JSON.parse(str) as T;
  } catch (error) {
    console.error('Failed to parse data:', error);
    return defaultValue;
  }
};
