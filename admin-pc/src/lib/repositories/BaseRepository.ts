/**
 * 基础 Repository 类
 * 提供通用的 CRUD 操作
 */

import { dbManager, QueryResult } from '../db/mysql';
import { dataSource } from '../db/dataSource';

/**
 * 分页参数
 */
export interface PaginationParams {
  page: number;
  limit: number;
}

/**
 * 分页结果
 */
export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

/**
 * 查询条件
 */
export interface QueryConditions {
  [key: string]: any;
}

/**
 * 排序参数
 */
export interface SortParams {
  field: string;
  order: 'ASC' | 'DESC';
}

/**
 * 基础 Repository 抽象类
 */
export abstract class BaseRepository<T> {
  protected tableName: string;

  constructor(tableName: string) {
    this.tableName = tableName;
  }

  /**
   * 根据 ID 查询
   */
  async findById(id: number | string): Promise<T | null> {
    const sql = `SELECT * FROM ${this.tableName} WHERE id = ? AND deleted_at IS NULL LIMIT 1`;
    const result = await dbManager.queryOne<T>(sql, [id]);
    
    return result.success && result.data ? result.data : null;
  }

  /**
   * 查询所有记录
   */
  async findAll(
    conditions?: QueryConditions,
    sort?: SortParams
  ): Promise<T[]> {
    let sql = `SELECT * FROM ${this.tableName} WHERE deleted_at IS NULL`;
    const params: any[] = [];

    // 添加查询条件
    if (conditions && Object.keys(conditions).length > 0) {
      const conditionParts: string[] = [];
      for (const [key, value] of Object.entries(conditions)) {
        if (value !== undefined && value !== null) {
          conditionParts.push(`${key} = ?`);
          params.push(value);
        }
      }
      if (conditionParts.length > 0) {
        sql += ` AND ${conditionParts.join(' AND ')}`;
      }
    }

    // 添加排序
    if (sort) {
      sql += ` ORDER BY ${sort.field} ${sort.order}`;
    } else {
      sql += ` ORDER BY id DESC`;
    }

    const result = await dbManager.query<T>(sql, params);
    return result.success && result.data ? result.data : [];
  }

  /**
   * 分页查询
   */
  async findByPage(
    pagination: PaginationParams,
    conditions?: QueryConditions,
    sort?: SortParams
  ): Promise<PaginatedResult<T>> {
    const { page, limit } = pagination;
    const offset = (page - 1) * limit;

    // 构建查询条件
    let whereClause = 'WHERE deleted_at IS NULL';
    const params: any[] = [];

    if (conditions && Object.keys(conditions).length > 0) {
      const conditionParts: string[] = [];
      for (const [key, value] of Object.entries(conditions)) {
        if (value !== undefined && value !== null) {
          conditionParts.push(`${key} = ?`);
          params.push(value);
        }
      }
      if (conditionParts.length > 0) {
        whereClause += ` AND ${conditionParts.join(' AND ')}`;
      }
    }

    // 查询总数
    const countSql = `SELECT COUNT(*) as total FROM ${this.tableName} ${whereClause}`;
    const countResult = await dbManager.queryOne<{ total: number }>(
      countSql,
      params
    );
    const total = countResult.success && countResult.data 
      ? countResult.data.total 
      : 0;

    // 查询数据
    let dataSql = `SELECT * FROM ${this.tableName} ${whereClause}`;
    
    // 添加排序
    if (sort) {
      dataSql += ` ORDER BY ${sort.field} ${sort.order}`;
    } else {
      dataSql += ` ORDER BY id DESC`;
    }
    
    dataSql += ` LIMIT ? OFFSET ?`;
    const dataParams = [...params, limit, offset];
    
    const dataResult = await dbManager.query<T>(dataSql, dataParams);
    const items = dataResult.success && dataResult.data ? dataResult.data : [];

    return {
      items,
      total,
      page,
      limit,
      hasMore: offset + items.length < total,
    };
  }

  /**
   * 插入记录
   */
  async insert(data: Partial<T>): Promise<number | null> {
    const fields = Object.keys(data);
    const values = Object.values(data);
    const placeholders = fields.map(() => '?').join(', ');

    const sql = `
      INSERT INTO ${this.tableName} (${fields.join(', ')})
      VALUES (${placeholders})
    `;

    const result = await dbManager.insert(sql, values);
    return result.success && result.insertId ? result.insertId : null;
  }

  /**
   * 批量插入
   */
  async batchInsert(dataList: Partial<T>[]): Promise<boolean> {
    if (dataList.length === 0) return true;

    const connection = await dbManager.beginTransaction();
    if (!connection) return false;

    try {
      const fields = Object.keys(dataList[0]);
      const placeholders = fields.map(() => '?').join(', ');
      const sql = `
        INSERT INTO ${this.tableName} (${fields.join(', ')})
        VALUES (${placeholders})
      `;

      for (const data of dataList) {
        const values = Object.values(data);
        await connection.execute(sql, values);
      }

      await dbManager.commit(connection);
      return true;
    } catch (error) {
      await dbManager.rollback(connection);
      console.error(`[${this.tableName}] 批量插入失败:`, error);
      return false;
    }
  }

  /**
   * 更新记录
   */
  async update(id: number | string, data: Partial<T>): Promise<boolean> {
    const fields = Object.keys(data);
    const values = Object.values(data);
    const setClause = fields.map(field => `${field} = ?`).join(', ');

    const sql = `
      UPDATE ${this.tableName}
      SET ${setClause}, updated_at = NOW()
      WHERE id = ? AND deleted_at IS NULL
    `;

    const result = await dbManager.update(sql, [...values, id]);
    return result.success && (result.affectedRows || 0) > 0;
  }

  /**
   * 删除记录（软删除）
   */
  async delete(id: number | string): Promise<boolean> {
    const sql = `
      UPDATE ${this.tableName}
      SET deleted_at = NOW()
      WHERE id = ? AND deleted_at IS NULL
    `;

    const result = await dbManager.delete(sql, [id]);
    return result.success && (result.affectedRows || 0) > 0;
  }

  /**
   * 物理删除记录
   */
  async hardDelete(id: number | string): Promise<boolean> {
    const sql = `DELETE FROM ${this.tableName} WHERE id = ?`;
    const result = await dbManager.delete(sql, [id]);
    return result.success && (result.affectedRows || 0) > 0;
  }

  /**
   * 批量删除（软删除）
   */
  async batchDelete(ids: (number | string)[]): Promise<boolean> {
    if (ids.length === 0) return true;

    const placeholders = ids.map(() => '?').join(', ');
    const sql = `
      UPDATE ${this.tableName}
      SET deleted_at = NOW()
      WHERE id IN (${placeholders}) AND deleted_at IS NULL
    `;

    const result = await dbManager.update(sql, ids);
    return result.success;
  }

  /**
   * 统计记录数
   */
  async count(conditions?: QueryConditions): Promise<number> {
    let sql = `SELECT COUNT(*) as total FROM ${this.tableName} WHERE deleted_at IS NULL`;
    const params: any[] = [];

    if (conditions && Object.keys(conditions).length > 0) {
      const conditionParts: string[] = [];
      for (const [key, value] of Object.entries(conditions)) {
        if (value !== undefined && value !== null) {
          conditionParts.push(`${key} = ?`);
          params.push(value);
        }
      }
      if (conditionParts.length > 0) {
        sql += ` AND ${conditionParts.join(' AND ')}`;
      }
    }

    const result = await dbManager.queryOne<{ total: number }>(sql, params);
    return result.success && result.data ? result.data.total : 0;
  }

  /**
   * 检查记录是否存在
   */
  async exists(id: number | string): Promise<boolean> {
    const sql = `
      SELECT COUNT(*) as count FROM ${this.tableName}
      WHERE id = ? AND deleted_at IS NULL
    `;
    const result = await dbManager.queryOne<{ count: number }>(sql, [id]);
    return result.success && result.data ? result.data.count > 0 : false;
  }

  /**
   * 执行自定义 SQL 查询
   */
  async executeQuery<R = any>(sql: string, params?: any[]): Promise<R[]> {
    const result = await dbManager.query<R>(sql, params);
    return result.success && result.data ? result.data : [];
  }

  /**
   * 执行自定义 SQL（单条结果）
   */
  async executeQueryOne<R = any>(
    sql: string,
    params?: any[]
  ): Promise<R | null> {
    const result = await dbManager.queryOne<R>(sql, params);
    return result.success && result.data ? result.data : null;
  }
}
