import { safeStorage } from './storage';

// 测试数据持久化功能
describe('Data Persistence Tests', () => {
  // 测试前清理存储
  beforeEach(() => {
    // 清理所有存储数据
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('energy-task-management')) {
        localStorage.removeItem(key);
        i--;
      }
    }
  });

  // 测试1：用户认证信息持久化
  test('User authentication data persistence', async () => {
    // 创建测试用户数据
    const testUser = {
      username: 'testuser123',
      password: 'testpassword456'
    };

    // 模拟用户注册和登录流程
    // 这里使用set方法直接存储用户数据，模拟实际流程
    const users = {
      [testUser.username]: {
        id: 'user-test-123',
        username: testUser.username,
        // 这里假设已经过哈希处理
        password: 'hashed-test-password'
      }
    };

    // 存储用户数据
    const result = safeStorage.set('users', users);
    expect(result).toBe(true);

    // 模拟服务重启（清除内存中的状态，重新获取数据）
    // 这里通过重新获取数据来模拟
    const retrievedUsers = safeStorage.get('users', {});
    expect(retrievedUsers).toEqual(users);
  });

  // 测试2：业务数据持久化
  test('Business data persistence', () => {
    // 创建大量测试业务数据
    const testTasks = Array.from({ length: 1000 }, (_, i) => ({
      id: `task-${i}`,
      title: `Task ${i}`,
      description: `Description for task ${i}`,
      status: i % 3 === 0 ? 'todo' : i % 3 === 1 ? 'in-progress' : 'completed',
      priority: i % 3 === 0 ? 'low' : i % 3 === 1 ? 'medium' : 'high',
      dueDate: new Date(Date.now() + i * 86400000).toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }));

    // 存储业务数据
    const startTime = Date.now();
    const result = safeStorage.set('tasks-123', testTasks);
    const endTime = Date.now();
    const writeTime = endTime - startTime;
    
    console.log(`Write time for 1000 tasks: ${writeTime}ms`);
    expect(result).toBe(true);
    expect(writeTime).toBeLessThan(100); // 写入时间应小于100ms

    // 模拟服务重启，重新获取数据
    const retrieveStartTime = Date.now();
    const retrievedTasks = safeStorage.get('tasks-123', []);
    const retrieveEndTime = Date.now();
    const readTime = retrieveEndTime - retrieveStartTime;
    
    console.log(`Read time for 1000 tasks: ${readTime}ms`);
    expect(retrievedTasks.length).toBe(1000);
    expect(retrievedTasks[0]).toEqual(testTasks[0]);
    expect(retrievedTasks[999]).toEqual(testTasks[999]);
    expect(readTime).toBeLessThan(50); // 读取时间应小于50ms
  });

  // 测试3：数据完整性验证
  test('Data integrity verification', () => {
    // 创建测试数据
    const testData = {
      key: 'test-data',
      value: 'test-value',
      nested: { data: 'nested-data' },
      array: [1, 2, 3, 4, 5]
    };

    // 存储数据
    safeStorage.set('test-integrity', testData);

    // 获取并验证数据
    const retrievedData = safeStorage.get('test-integrity', {});
    expect(retrievedData).toEqual(testData);

    // 模拟数据损坏（直接修改localStorage中的数据）
    const prefixedKey = 'energy-task-management-test-integrity';
    let storedData = localStorage.getItem(prefixedKey);
    if (storedData) {
      // 修改存储的数据，模拟损坏
      storedData = storedData.replace('test-value', 'corrupted-value');
      localStorage.setItem(prefixedKey, storedData);

      // 尝试获取损坏的数据，应该返回默认值
      const corruptedData = safeStorage.get('test-integrity', { defaultValue: 'recovered' });
      expect(corruptedData).toEqual({ defaultValue: 'recovered' });
    }
  });

  // 测试4：数据备份和恢复
  test('Data backup and restore', () => {
    // 创建测试数据
    const testData = {
      id: 'test-backup-data',
      content: 'This is test data for backup and restore',
      version: 1.0,
      createdAt: new Date().toISOString()
    };

    // 存储数据
    safeStorage.set('test-backup', testData);

    // 创建备份
    const backupResult = safeStorage.backup('test-backup');
    expect(backupResult).toBe(true);

    // 修改原始数据
    const modifiedData = { ...testData, version: 2.0, updatedAt: new Date().toISOString() };
    safeStorage.set('test-backup', modifiedData);

    // 验证数据已修改
    let retrievedData = safeStorage.get('test-backup', {});
    expect(retrievedData).toEqual(modifiedData);

    // 恢复数据
    const restoreResult = safeStorage.restore('test-backup');
    expect(restoreResult).toBe(true);

    // 验证数据已恢复
    retrievedData = safeStorage.get('test-backup', {});
    expect(retrievedData).toEqual(testData);
  });

  // 测试5：自动备份功能
  test('Auto backup functionality', () => {
    // 创建测试数据
    const testData = {
      id: 'test-auto-backup',
      content: 'This is test data for auto backup',
      autoBackupTest: true
    };

    // 存储数据
    safeStorage.set('test-auto-backup', testData);

    // 手动触发备份
    const backupResult = safeStorage.forceBackupAllData();
    expect(backupResult).toBe(true);

    // 验证备份成功（通过检查是否有备份文件）
    let hasBackup = false;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('energy-task-management-test-auto-backup-backup-')) {
        hasBackup = true;
        break;
      }
    }
    expect(hasBackup).toBe(true);
  });

  // 测试6：大量数据性能测试
  test('Performance with large data sets', () => {
    // 创建1000个用户记录
    interface TestUser {
      id: string;
      username: string;
      password: string;
      email: string;
    }
    const testUsers: Record<string, TestUser> = {};
    for (let i = 0; i < 1000; i++) {
      testUsers[`user-${i}`] = {
        id: `user-${i}`,
        username: `user${i}`,
        password: `hashed-password-${i}`,
        email: `user${i}@example.com`
      };
    }

    // 存储大量用户数据
    const userWriteStartTime = Date.now();
    const userWriteResult = safeStorage.set('large-users', testUsers);
    const userWriteEndTime = Date.now();
    const userWriteTime = userWriteEndTime - userWriteStartTime;
    
    console.log(`Write time for 1000 users: ${userWriteTime}ms`);
    expect(userWriteResult).toBe(true);
    expect(userWriteTime).toBeLessThan(200); // 写入1000个用户应小于200ms

    // 创建10000条业务数据
    const testBusinessData = Array.from({ length: 10000 }, (_, i) => ({
      id: `business-data-${i}`,
      userId: `user-${i % 1000}`,
      content: `Business data content ${i}`,
      status: i % 5 === 0 ? 'active' : i % 5 === 1 ? 'pending' : i % 5 === 2 ? 'completed' : i % 5 === 3 ? 'cancelled' : 'archived',
      createdAt: new Date(Date.now() - i * 3600000).toISOString(),
      updatedAt: new Date().toISOString()
    }));

    // 存储大量业务数据
    const businessWriteStartTime = Date.now();
    const businessWriteResult = safeStorage.set('large-business-data', testBusinessData);
    const businessWriteEndTime = Date.now();
    const businessWriteTime = businessWriteEndTime - businessWriteStartTime;
    
    console.log(`Write time for 10000 business data: ${businessWriteTime}ms`);
    expect(businessWriteResult).toBe(true);
    expect(businessWriteTime).toBeLessThan(500); // 写入10000条业务数据应小于500ms

    // 读取大量用户数据
    const userReadStartTime = Date.now();
    const retrievedUsers = safeStorage.get('large-users', {});
    const userReadEndTime = Date.now();
    const userReadTime = userReadEndTime - userReadStartTime;
    
    console.log(`Read time for 1000 users: ${userReadTime}ms`);
    expect(Object.keys(retrievedUsers).length).toBe(1000);
    expect(userReadTime).toBeLessThan(100); // 读取1000个用户应小于100ms

    // 读取大量业务数据
    const businessReadStartTime = Date.now();
    const retrievedBusinessData = safeStorage.get('large-business-data', []);
    const businessReadEndTime = Date.now();
    const businessReadTime = businessReadEndTime - businessReadStartTime;
    
    console.log(`Read time for 10000 business data: ${businessReadTime}ms`);
    expect(retrievedBusinessData.length).toBe(10000);
    expect(businessReadTime).toBeLessThan(200); // 读取10000条业务数据应小于200ms
  });

  // 测试7：服务重启后数据完整性
  test('Data integrity after multiple restarts', () => {
    // 创建测试数据
    const testData = {
      users: {
        user1: {
          id: 'user1',
          username: 'user1',
          password: 'hashed-pass1'
        },
        user2: {
          id: 'user2',
          username: 'user2',
          password: 'hashed-pass2'
        },
        user3: {
          id: 'user3',
          username: 'user3',
          password: 'hashed-pass3'
        }
      },
      tasks: Array.from({ length: 100 }, (_, i) => ({
        id: `task-${i}`,
        title: `Task ${i}`,
        status: 'todo',
        priority: 'medium',
        userId: i % 3 === 0 ? 'user1' : i % 3 === 1 ? 'user2' : 'user3',
        createdAt: new Date().toISOString()
      })),
      tags: Array.from({ length: 50 }, (_, i) => ({
        id: `tag-${i}`,
        name: `Tag ${i}`,
        color: `#${Math.floor(Math.random()*16777215).toString(16)}`
      }))
    };

    // 存储所有测试数据
    Object.entries(testData).forEach(([key, value]) => {
      safeStorage.set(key, value);
    });

    // 模拟多次服务重启
    for (let i = 0; i < 5; i++) {
      // 模拟服务重启，通过重新获取数据来验证
      Object.entries(testData).forEach(([key, expectedValue]) => {
        const retrievedValue = safeStorage.get(key, {});
        expect(retrievedValue).toEqual(expectedValue);
      });
    }
  });

  // 测试8：数据完整性状态检查
  test('Data integrity status check', () => {
    // 创建测试数据
    const testData = {
      validData: {
        id: 'valid-1',
        content: 'This is valid data'
      },
      anotherValidData: {
        id: 'valid-2',
        content: 'This is another valid data'
      }
    };

    // 存储数据
    Object.entries(testData).forEach(([key, value]) => {
      safeStorage.set(key, value);
    });

    // 获取所有数据的完整性状态
    const integrityStatus = safeStorage.getAllDataIntegrityStatus();
    
    // 验证所有数据都是有效的
    Object.keys(testData).forEach(key => {
      expect(integrityStatus[key]).toBeDefined();
      expect(integrityStatus[key].valid).toBe(true);
      expect(integrityStatus[key].lastModified).toBeDefined();
    });
  });
});

// 运行所有测试
// 注意：在实际环境中，这将通过测试框架运行
// 这里添加一个简单的运行函数用于手动测试
if (typeof window !== 'undefined') {
  // 定义测试结果类型
  interface TestResult {
    test: string;
    status: 'PASS' | 'FAIL';
    error?: string;
  }
  
  // 在浏览器环境中，添加一个全局函数来运行测试
  (window as { runStorageTests?: () => Promise<TestResult[]> }).runStorageTests = async () => {
    console.log('Running storage tests...');
    const results: TestResult[] = [];
    
    // 测试1：用户认证信息持久化
    try {
      await runUserAuthTest();
      results.push({ test: 'User Auth Persistence', status: 'PASS' });
    } catch (error) {
      results.push({ test: 'User Auth Persistence', status: 'FAIL', error: (error as Error).message });
    }
    
    // 测试2：业务数据持久化
    try {
      runBusinessDataTest();
      results.push({ test: 'Business Data Persistence', status: 'PASS' });
    } catch (error) {
      results.push({ test: 'Business Data Persistence', status: 'FAIL', error: (error as Error).message });
    }
    
    // 测试3：数据完整性验证
    try {
      runDataIntegrityTest();
      results.push({ test: 'Data Integrity Verification', status: 'PASS' });
    } catch (error) {
      results.push({ test: 'Data Integrity Verification', status: 'FAIL', error: (error as Error).message });
    }
    
    // 测试4：数据备份和恢复
    try {
      runBackupRestoreTest();
      results.push({ test: 'Data Backup and Restore', status: 'PASS' });
    } catch (error) {
      results.push({ test: 'Data Backup and Restore', status: 'FAIL', error: (error as Error).message });
    }
    
    // 测试5：大量数据性能测试
    try {
      runLargeDataPerformanceTest();
      results.push({ test: 'Large Data Performance', status: 'PASS' });
    } catch (error) {
      results.push({ test: 'Large Data Performance', status: 'FAIL', error: (error as Error).message });
    }
    
    console.log('Test Results:', results);
    return results;
  };
  
  // 辅助测试函数
  async function runUserAuthTest() {
    const testUser = { username: 'testuser123', password: 'testpassword456' };
    const users = {
      [testUser.username]: {
        id: 'user-test-123',
        username: testUser.username,
        password: 'hashed-test-password'
      }
    };
    safeStorage.set('users', users);
    const retrievedUsers = safeStorage.get('users', {});
    if (JSON.stringify(retrievedUsers) !== JSON.stringify(users)) {
      throw new Error('User auth data persistence failed');
    }
  }
  
  function runBusinessDataTest() {
    const testTasks = Array.from({ length: 1000 }, (_, i) => ({
      id: `task-${i}`,
      title: `Task ${i}`,
      status: i % 3 === 0 ? 'todo' : i % 3 === 1 ? 'in-progress' : 'completed'
    }));
    safeStorage.set('tasks-123', testTasks);
    const retrievedTasks = safeStorage.get('tasks-123', []);
    if (retrievedTasks.length !== 1000) {
      throw new Error('Business data persistence failed');
    }
  }
  
  function runDataIntegrityTest() {
    const testData = { key: 'test-data', value: 'test-value' };
    safeStorage.set('test-integrity', testData);
    const retrievedData = safeStorage.get('test-integrity', {});
    if (JSON.stringify(retrievedData) !== JSON.stringify(testData)) {
      throw new Error('Data integrity verification failed');
    }
  }
  
  function runBackupRestoreTest() {
    const testData = { id: 'test-backup-data', content: 'Backup test data' };
    safeStorage.set('test-backup', testData);
    safeStorage.backup('test-backup');
    const modifiedData = { ...testData, modified: true };
    safeStorage.set('test-backup', modifiedData);
    safeStorage.restore('test-backup');
    const restoredData = safeStorage.get('test-backup', {});
    if (JSON.stringify(restoredData) !== JSON.stringify(testData)) {
      throw new Error('Data backup and restore failed');
    }
  }
  
  function runLargeDataPerformanceTest() {
    // 创建1000个用户
    const testUsers = Array.from({ length: 1000 }, (_, i) => ({
      id: `user-${i}`,
      username: `user${i}`,
      password: `hashed-pass${i}`
    }));
    safeStorage.set('large-users-test', testUsers);
    const retrievedUsers = safeStorage.get('large-users-test', []);
    if (retrievedUsers.length !== 1000) {
      throw new Error('Large data performance test failed');
    }
  }
}
