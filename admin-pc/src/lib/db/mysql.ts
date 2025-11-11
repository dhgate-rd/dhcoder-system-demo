/**
 * MySQL 数据库连接管理
 * 支持连接池管理、自动重连、健康检查
 */

import mysql from 'mysql2/promise';

/**
 * 数据库配置接口
 */
export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  charset?: string;
  connectionLimit?: number;
  queueLimit?: number;
  connectTimeout?: number;
  acquireTimeout?: number;
  waitForConnections?: boolean;
  enableKeepAlive?: boolean;
  keepAliveInitialDelay?: number;
}

/**
 * 查询结果接口
 */
export interface QueryResult<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  affectedRows?: number;
  insertId?: number;
}

/**
 * 数据库连接池管理类
 */
class DatabaseManager {
  private pool: mysql.Pool | null = null;
  private config: DatabaseConfig | null = null;
  private isConnected: boolean = false;

  /**
   * 初始化数据库连接池
   */
  async initialize(config: DatabaseConfig): Promise<void> {
    try {
      this.config = config;

      // 创建连接池
      this.pool = mysql.createPool({
        host: config.host,
        port: config.port,
        database: config.database,
        user: config.user,
        password: config.password,
        charset: config.charset || 'utf8mb4',
        connectionLimit: config.connectionLimit || 10,
        queueLimit: config.queueLimit || 0,
        connectTimeout: config.connectTimeout || 10000,
        waitForConnections: config.waitForConnections ?? true,
        enableKeepAlive: config.enableKeepAlive ?? true,
        keepAliveInitialDelay: config.keepAliveInitialDelay || 10000,
      });

      // 测试连接
      await this.testConnection();
      this.isConnected = true;

      console.log('[Database] MySQL 连接池初始化成功');
      console.log(`[Database] 数据库: ${config.database}@${config.host}:${config.port}`);
    } catch (error) {
      this.isConnected = false;
      console.error('[Database] MySQL 连接池初始化失败:', error);
      throw error;
    }
  }

  /**
   * 测试数据库连接
   */
  private async testConnection(): Promise<void> {
    if (!this.pool) {
      throw new Error('数据库连接池未初始化');
    }

    const connection = await this.pool.getConnection();
    try {
      await connection.ping();
      console.log('[Database] 连接测试成功');
    } finally {
      connection.release();
    }
  }

  /**
   * 获取数据库连接
   */
  async getConnection(): Promise<mysql.PoolConnection> {
    if (!this.pool) {
      throw new Error('数据库连接池未初始化，请先调用 initialize()');
    }

    return await this.pool.getConnection();
  }

  /**
   * 执行查询
   */
  async query<T = any>(
    sql: string,
    params?: any[]
  ): Promise<QueryResult<T[]>> {
    if (!this.pool) {
      return {
        success: false,
        error: '数据库连接池未初始化',
      };
    }

    try {
      const [rows] = await this.pool.execute(sql, params);
      return {
        success: true,
        data: rows as T[],
      };
    } catch (error: any) {
      console.error('[Database] 查询失败:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * 执行查询（返回单条记录）
   */
  async queryOne<T = any>(
    sql: string,
    params?: any[]
  ): Promise<QueryResult<T>> {
    const result = await this.query<T>(sql, params);

    if (!result.success || !result.data) {
      return result as QueryResult<T>;
    }

    return {
      success: true,
      data: result.data[0] || null,
    };
  }

  /**
   * 执行插入
   */
  async insert(
    sql: string,
    params?: any[]
  ): Promise<QueryResult> {
    if (!this.pool) {
      return {
        success: false,
        error: '数据库连接池未初始化',
      };
    }

    try {
      const [result] = await this.pool.execute(sql, params);
      const insertResult = result as mysql.ResultSetHeader;

      return {
        success: true,
        affectedRows: insertResult.affectedRows,
        insertId: insertResult.insertId,
      };
    } catch (error: any) {
      console.error('[Database] 插入失败:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * 执行更新
   */
  async update(
    sql: string,
    params?: any[]
  ): Promise<QueryResult> {
    if (!this.pool) {
      return {
        success: false,
        error: '数据库连接池未初始化',
      };
    }

    try {
      const [result] = await this.pool.execute(sql, params);
      const updateResult = result as mysql.ResultSetHeader;

      return {
        success: true,
        affectedRows: updateResult.affectedRows,
      };
    } catch (error: any) {
      console.error('[Database] 更新失败:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * 执行删除
   */
  async delete(
    sql: string,
    params?: any[]
  ): Promise<QueryResult> {
    return await this.update(sql, params);
  }

  /**
   * 开始事务
   */
  async beginTransaction(): Promise<mysql.PoolConnection | null> {
    if (!this.pool) {
      console.error('[Database] 数据库连接池未初始化');
      return null;
    }

    try {
      const connection = await this.pool.getConnection();
      await connection.beginTransaction();
      return connection;
    } catch (error) {
      console.error('[Database] 开始事务失败:', error);
      return null;
    }
  }

  /**
   * 提交事务
   */
  async commit(connection: mysql.PoolConnection): Promise<boolean> {
    try {
      await connection.commit();
      connection.release();
      return true;
    } catch (error) {
      console.error('[Database] 提交事务失败:', error);
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error('[Database] 回滚事务失败:', rollbackError);
      }
      connection.release();
      return false;
    }
  }

  /**
   * 回滚事务
   */
  async rollback(connection: mysql.PoolConnection): Promise<void> {
    try {
      await connection.rollback();
    } catch (error) {
      console.error('[Database] 回滚事务失败:', error);
    } finally {
      connection.release();
    }
  }

  /**
   * 健康检查
   */
  async healthCheck(): Promise<{
    isHealthy: boolean;
    message?: string;
  }> {
    if (!this.pool) {
      return {
        isHealthy: false,
        message: '数据库连接池未初始化',
      };
    }

    try {
      const connection = await this.pool.getConnection();
      await connection.ping();
      connection.release();

      return {
        isHealthy: true,
        message: '数据库连接正常',
      };
    } catch (error: any) {
      return {
        isHealthy: false,
        message: error.message,
      };
    }
  }

  /**
   * 获取连接池状态
   */
  getPoolStatus() {
    if (!this.pool) {
      return null;
    }

    return {
      isConnected: this.isConnected,
      config: {
        host: this.config?.host,
        port: this.config?.port,
        database: this.config?.database,
        connectionLimit: this.config?.connectionLimit,
      },
    };
  }

  /**
   * 关闭连接池
   */
  async close(): Promise<void> {
    if (this.pool) {
      await this.pool.end();
      this.pool = null;
      this.isConnected = false;
      console.log('[Database] 数据库连接池已关闭');
    }
  }
}

// 导出单例
export const dbManager = new DatabaseManager();

/**
 * 初始化数据库连接
 */
export async function initDatabase(): Promise<void> {
  const config: DatabaseConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    database: process.env.DB_NAME || 'employment_system',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    charset: process.env.DB_CHARSET || 'utf8mb4',
    connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT || '10'),
    queueLimit: parseInt(process.env.DB_QUEUE_LIMIT || '0'),
    connectTimeout: parseInt(process.env.DB_CONNECT_TIMEOUT || '10000'),
  };

  await dbManager.initialize(config);
}

export default dbManager;
