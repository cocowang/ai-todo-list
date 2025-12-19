// 存储工具类，提供安全的数据存储、备份和恢复功能

// 存储操作类型
type StorageOperation = 'get' | 'set' | 'remove' | 'clear' | 'backup' | 'restore' | 'getAllDataIntegrityStatus';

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

  // 初始化自动备份和数据恢复
  private initAutoBackup(): void {
    // 服务启动时执行数据完整性检查和恢复
    this.checkAndRecoverAllData();
    
    if (this.config.backupInterval) {
      this.backupTimer = window.setInterval(() => {
        this.backupAllData();
      }, this.config.backupInterval);
    }
  }

  // 检查并恢复所有数据
  private checkAndRecoverAllData(): void {
    try {
      if (!this.checkStorageAvailability()) {
        return;
      }

      // 获取所有需要检查的数据键
      const dataKeys: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(this.config.prefix) && !key.includes('-backup-') && !key.includes('-temp')) {
          dataKeys.push(key.replace(`${this.config.prefix}-`, ''));
        }
      }

      // 检查每个数据项的完整性，损坏则尝试恢复
      let recoveredCount = 0;
      let totalCount = 0;
      
      for (const key of dataKeys) {
        totalCount++;
        const prefixedKey = this.getPrefixedKey(key);
        const item = localStorage.getItem(prefixedKey);
        
        if (item) {
          try {
            const parsed = JSON.parse(item);
            if (!this.verifyChecksum(parsed)) {
              // 数据损坏，尝试恢复
              if (this.restore(key)) {
                recoveredCount++;
              }
            }
          } catch {
            // 解析失败，尝试恢复
            if (this.restore(key)) {
              recoveredCount++;
            }
          }
        }
      }
      
      this.log('restore', 'all', true, undefined, {
        total: totalCount,
        recovered: recoveredCount
      });
      
    } catch (error) {
      this.log('restore', 'all', false, 'Failed to check and recover all data', { error: String(error) });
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
  private log(operation: StorageOperation, key: string, success: boolean, errorMessage?: string, details?: Record<string, any>): void {
    const log: StorageLog = {
      timestamp: Date.now(),
      operation,
      key,
      success,
      error: errorMessage,
      details
    };
    this.logs.push(log);
    // 只保留最近100条日志
    if (this.logs.length > 100) {
      this.logs.shift();
    }
    // 开发环境下打印日志
    if (import.meta.env.MODE === 'development') {
      console[success ? 'log' : 'error'](`[Storage] ${operation.toUpperCase()} ${key}: ${success ? 'SUCCESS' : 'FAILED'}`, details || errorMessage);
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
      this.log('get', 'storage-check', false, 'Storage unavailable', { error: String(error) });
      return false;
    }
  }

  // 获取存储数据（包含完整性验证）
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
      
      // 检查是否为新格式（包含校验和）
      if (this.verifyChecksum(parsed)) {
        // 新格式，返回实际数据
        this.log('get', prefixedKey, true, undefined, { value: parsed.data });
        return parsed.data;
      } else {
        // 旧格式或数据损坏，尝试恢复
        this.log('get', prefixedKey, false, 'Data integrity check failed, attempting restore', { value: parsed });
        
        // 尝试恢复数据
        const restoreSuccess = this.restore(key);
        if (restoreSuccess) {
          // 恢复成功，重新获取数据
          return this.get(key, defaultValue);
        } else {
          // 恢复失败，返回默认值
          this.log('get', prefixedKey, false, 'Failed to restore data, returning default value');
          return defaultValue;
        }
      }
    } catch (error) {
      this.log('get', prefixedKey, false, 'Failed to parse data', { error: String(error) });
      // 尝试恢复数据
      try {
        this.restore(key);
        return this.get(key, defaultValue);
      } catch {
        return defaultValue;
      }
    }
  }

  // 设置存储数据（实现原子性写入）
  set<T>(key: string, value: T): boolean {
    const prefixedKey = this.getPrefixedKey(key);
    try {
      if (!this.checkStorageAvailability()) {
        return false;
      }

      // 创建包含数据完整性校验的对象
      const dataWithChecksum = {
        data: value,
        checksum: this.generateChecksum(value),
        timestamp: Date.now(),
        version: '1.0' // 数据格式版本
      };

      const serialized = JSON.stringify(dataWithChecksum);
      
      // 实现原子性写入：先写入临时键，成功后再替换原键
      const tempKey = `${prefixedKey}-temp`;
      localStorage.setItem(tempKey, serialized);
      localStorage.removeItem(prefixedKey);
      if (localStorage.renameItem) {
        localStorage.renameItem(tempKey, prefixedKey);
      } else {
        localStorage.setItem(prefixedKey, serialized);
      }
      localStorage.removeItem(tempKey);
      
      this.log('set', prefixedKey, true, undefined, { value });
      return true;
    } catch (error) {
      this.log('set', prefixedKey, false, 'Failed to serialize or store data', { error: String(error) });
      return false;
    }
  }

  // 生成数据校验和
  private generateChecksum<T>(data: T): string {
    const serialized = JSON.stringify(data);
    let hash = 0;
    for (let i = 0; i < serialized.length; i++) {
      const char = serialized.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash).toString(16).padStart(8, '0');
  }

  // 验证数据完整性
  private verifyChecksum<T>(dataWithChecksum: { data: T; checksum: string; timestamp: number; version: string } | any): boolean {
    if (!dataWithChecksum || typeof dataWithChecksum !== 'object') {
      return false;
    }
    
    const { data, checksum, timestamp, version } = dataWithChecksum as { data: T; checksum: string; timestamp: number; version: string };
    if (!checksum || !timestamp || !version) {
      return false;
    }
    
    const computedChecksum = this.generateChecksum(data);
    return computedChecksum === checksum;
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
      this.log('remove', prefixedKey, false, 'Failed to remove data', { error: String(error) });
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
      this.log('clear', 'all', false, 'Failed to clear data', { error: String(error) });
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
      this.log('backup', prefixedKey, false, 'Failed to backup data', { error: String(error) });
      return false;
    }
  }

  // 备份所有数据（增强版）
  backupAllData(): boolean {
    try {
      if (!this.checkStorageAvailability()) {
        return false;
      }

      const keysToBackup: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(this.config.prefix) && !key.includes('-backup-') && !key.includes('-temp')) {
          keysToBackup.push(key.replace(`${this.config.prefix}-`, ''));
        }
      }

      // 记录备份开始时间
      const startTime = Date.now();
      let successCount = 0;
      let totalCount = 0;
      
      for (const key of keysToBackup) {
        totalCount++;
        if (this.backup(key)) {
          successCount++;
        }
      }
      
      // 记录备份结束时间和耗时
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      this.log('backup', 'all', true, undefined, {
        successCount,
        totalCount,
        duration,
        timestamp: startTime
      });
      
      return true;
    } catch (error) {
      this.log('backup', 'all', false, 'Failed to backup all data', { error: String(error) });
      return false;
    }
  }

  // 强制备份所有数据（用于手动触发）
  forceBackupAllData(): boolean {
    return this.backupAllData();
  }

  // 获取所有数据的完整性状态
  getAllDataIntegrityStatus(): Record<string, { valid: boolean; lastModified?: number }> {
    const result: Record<string, { valid: boolean; lastModified?: number }> = {};
    
    try {
      if (!this.checkStorageAvailability()) {
        return result;
      }

      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(this.config.prefix) && !key.includes('-backup-') && !key.includes('-temp')) {
          const dataKey = key.replace(`${this.config.prefix}-`, '');
          const item = localStorage.getItem(key);
          
          if (item) {
            try {
              const parsed = JSON.parse(item);
              const valid = this.verifyChecksum(parsed);
              result[dataKey] = {
                valid,
                lastModified: parsed.timestamp
              };
            } catch {
              result[dataKey] = { valid: false };
            }
          }
        }
      }
    } catch (error) {
      this.log('getAllDataIntegrityStatus', 'all', false, 'Failed to check data integrity', { error: String(error) });
    }
    
    return result;
  }

  // 恢复单个数据（支持新格式）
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
        try {
          const parsedBackup = JSON.parse(backupData);
          
          // 检查备份是否有效
          if (this.verifyChecksum(parsedBackup)) {
            localStorage.setItem(prefixedKey, backupData);
            this.log('restore', prefixedKey, true, undefined, { backupKey });
            return true;
          } else {
            // 备份数据损坏，尝试其他备份
            this.log('restore', prefixedKey, false, 'Backup data integrity check failed', { backupKey });
            return false;
          }
        } catch (parseError) {
          this.log('restore', prefixedKey, false, 'Failed to parse backup data', { error: String(parseError) });
          return false;
        }
      }
      return false;
    } catch (error) {
      this.log('restore', prefixedKey, false, 'Failed to restore data', { error: String(error) });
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
    } catch {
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
