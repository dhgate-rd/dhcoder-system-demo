/**
 * 管理员 Repository
 * 处理管理员相关的数据库操作
 */

import { BaseRepository } from './BaseRepository';

/**
 * 管理员数据库字段
 */
export interface AdminDatabaseFields {
  id?: number;
  username?: string;
  password?: string;
  real_name?: string;
  phone?: string;
  email?: string;
  avatar?: string;
  role?: string;
  permissions?: string | null; // JSON string
  status?: number;
  last_login_at?: string | null;
  login_ip?: string;
  created_at?: string;
  updated_at?: string;
}

/**
 * 管理员 Repository 类
 */
export class AdminRepository extends BaseRepository<AdminDatabaseFields> {
  constructor() {
    super('admins');
  }

  /**
   * 根据用户名查询管理员
   */
  async findByUsername(username: string): Promise<AdminDatabaseFields | null> {
    const sql = `
      SELECT * FROM ${this.tableName}
      WHERE username = ? AND status = 1
      LIMIT 1
    `;
    
    return await this.executeQueryOne<AdminDatabaseFields>(sql, [username]);
  }

  /**
   * 根据手机号查询管理员
   */
  async findByPhone(phone: string): Promise<AdminDatabaseFields | null> {
    const sql = `
      SELECT * FROM ${this.tableName}
      WHERE phone = ? AND status = 1
      LIMIT 1
    `;
    
    return await this.executeQueryOne<AdminDatabaseFields>(sql, [phone]);
  }

  /**
   * 更新最后登录信息
   */
  async updateLastLogin(id: number, ip: string): Promise<boolean> {
    const sql = `
      UPDATE ${this.tableName}
      SET 
        last_login_at = NOW(),
        login_ip = ?,
        updated_at = NOW()
      WHERE id = ?
    `;

    const result = await this.executeQuery(sql, [ip, id]);
    return result !== null;
  }

  /**
   * 验证管理员账号密码
   */
  async validateCredentials(
    username: string,
    password: string
  ): Promise<AdminDatabaseFields | null> {
    const sql = `
      SELECT * FROM ${this.tableName}
      WHERE username = ? AND password = ? AND status = 1
      LIMIT 1
    `;
    
    return await this.executeQueryOne<AdminDatabaseFields>(sql, [username, password]);
  }

  /**
   * 根据角色获取管理员列表
   */
  async findByRole(role: string): Promise<AdminDatabaseFields[]> {
    const sql = `
      SELECT * FROM ${this.tableName}
      WHERE role = ? AND status = 1
      ORDER BY created_at DESC
    `;
    
    return await this.executeQuery<AdminDatabaseFields>(sql, [role]);
  }
}

// 导出单例
export const adminRepository = new AdminRepository();
export default adminRepository;
