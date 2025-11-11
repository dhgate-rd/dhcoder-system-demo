/**
 * 数据源切换服务
 * 根据环境配置自动切换 Mock 数据或数据库数据
 */

import { dbManager } from './mysql';

/**
 * 数据源类型
 */
export type DataSourceType = 'mock' | 'database';

/**
 * 数据源配置
 */
export interface DataSourceConfig {
  type: DataSourceType;
  isProduction: boolean;
  env: string;
}

/**
 * 数据源管理器
 */
class DataSource {
  private sourceType: DataSourceType;
  private isInitialized: boolean = false;

  constructor() {
    // 根据环境变量确定数据源类型
    const envDataSource = process.env.DATA_SOURCE as DataSourceType;
    const nodeEnv = process.env.NODE_ENV || 'development';
    const publicEnv = process.env.NEXT_PUBLIC_ENV || 'development';

    // 优先级：环境变量 > 运行环境判断
    if (envDataSource === 'mock' || envDataSource === 'database') {
      this.sourceType = envDataSource;
    } else {
      // 开发环境默认使用 mock，生产/预发布环境使用数据库
      this.sourceType = nodeEnv === 'development' || publicEnv === 'development' 
        ? 'mock' 
        : 'database';
    }

    console.log(`[DataSource] 数据源类型: ${this.sourceType}`);
    console.log(`[DataSource] 运行环境: ${nodeEnv}`);
  }

  /**
   * 初始化数据源
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      console.log('[DataSource] 数据源已初始化，跳过');
      return;
    }

    if (this.sourceType === 'database') {
      try {
        console.log('[DataSource] 初始化数据库连接...');
        const { initDatabase } = await import('./mysql');
        await initDatabase();
        console.log('[DataSource] 数据库连接初始化成功');
      } catch (error) {
        console.error('[DataSource] 数据库连接初始化失败:', error);
        console.warn('[DataSource] 降级为 Mock 数据源');
        this.sourceType = 'mock';
      }
    } else {
      console.log('[DataSource] 使用 Mock 数据源，无需初始化数据库');
    }

    this.isInitialized = true;
  }

  /**
   * 获取当前数据源类型
   */
  getSourceType(): DataSourceType {
    return this.sourceType;
  }

  /**
   * 是否使用 Mock 数据
   */
  isMock(): boolean {
    return this.sourceType === 'mock';
  }

  /**
   * 是否使用数据库
   */
  isDatabase(): boolean {
    return this.sourceType === 'database';
  }

  /**
   * 强制切换数据源（仅用于测试）
   */
  setSourceType(type: DataSourceType): void {
    console.warn(`[DataSource] 手动切换数据源: ${this.sourceType} -> ${type}`);
    this.sourceType = type;
    this.isInitialized = false;
  }

  /**
   * 获取数据源配置信息
   */
  getConfig(): DataSourceConfig {
    return {
      type: this.sourceType,
      isProduction: process.env.NODE_ENV === 'production',
      env: process.env.NODE_ENV || 'development',
    };
  }

  /**
   * 执行数据源选择
   * @param mockFn Mock 数据函数
   * @param dbFn 数据库查询函数
   */
  async execute<T>(
    mockFn: () => T | Promise<T>,
    dbFn: () => T | Promise<T>
  ): Promise<T> {
    // 确保数据源已初始化
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      if (this.isMock()) {
        console.log('[DataSource] 使用 Mock 数据');
        return await Promise.resolve(mockFn());
      } else {
        console.log('[DataSource] 使用数据库数据');
        return await Promise.resolve(dbFn());
      }
    } catch (error) {
      console.error('[DataSource] 数据获取失败:', error);
      
      // 如果数据库查询失败且不是 Mock 模式，尝试降级到 Mock
      if (this.isDatabase()) {
        console.warn('[DataSource] 数据库查询失败，尝试降级到 Mock 数据');
        try {
          return await Promise.resolve(mockFn());
        } catch (mockError) {
          console.error('[DataSource] Mock 数据也获取失败:', mockError);
          throw mockError;
        }
      }
      
      throw error;
    }
  }

  /**
   * 健康检查
   */
  async healthCheck(): Promise<{
    status: 'healthy' | 'unhealthy';
    source: DataSourceType;
    message?: string;
  }> {
    if (this.isMock()) {
      return {
        status: 'healthy',
        source: 'mock',
        message: 'Mock 数据源正常运行',
      };
    }

    try {
      const health = await dbManager.healthCheck();
      return {
        status: health.isHealthy ? 'healthy' : 'unhealthy',
        source: 'database',
        message: health.message,
      };
    } catch (error: any) {
      return {
        status: 'unhealthy',
        source: 'database',
        message: error.message,
      };
    }
  }
}

// 导出单例
export const dataSource = new DataSource();

/**
 * 便捷函数：根据数据源执行相应操作
 */
export async function withDataSource<T>(
  mockFn: () => T | Promise<T>,
  dbFn: () => T | Promise<T>
): Promise<T> {
  return await dataSource.execute(mockFn, dbFn);
}

export default dataSource;
