/**
 * 认证服务层
 * 处理管理员登录、认证等业务逻辑
 */

import { dataSource } from '../db/dataSource';
import { adminRepository } from '../repositories/AdminRepository';
import { sign } from 'jsonwebtoken';

/**
 * 登录参数
 */
export interface LoginParams {
  account: string;
  password: string;
}

/**
 * 登录结果
 */
export interface LoginResult {
  success: boolean;
  token?: string;
  refresh_token?: string;
  expires_in?: number;
  admin_info?: {
    admin_id: number;
    name: string;
    role: string;
    account: string;
  };
  message?: string;
}

/**
 * 认证服务类
 */
class AuthService {
  /**
   * 管理员登录
   */
  async adminLogin(params: LoginParams): Promise<LoginResult> {
    const { account, password } = params;

    // 参数验证
    if (!account || !password) {
      return {
        success: false,
        message: '账号和密码不能为空',
      };
    }

    return await dataSource.execute(
      // Mock 数据源
      () => this.loginWithMock(account, password),
      // 数据库数据源
      () => this.loginWithDatabase(account, password)
    );
  }

  /**
   * 使用 Mock 数据登录
   */
  private loginWithMock(account: string, password: string): LoginResult {
    // 模拟管理员账号
    const mockAdmins = [
      {
        account: 'admin',
        password: '123456',
        admin_id: 1,
        name: '超级管理员',
        role: 'super_admin',
      },
      {
        account: 'finance',
        password: 'Finance@123',
        admin_id: 2,
        name: '财务管理员',
        role: 'finance_admin',
      },
      {
        account: 'business',
        password: 'Business@123',
        admin_id: 3,
        name: '业务管理员',
        role: 'business_admin',
      },
    ];

    const admin = mockAdmins.find(
      (a) => a.account === account && a.password === password
    );

    if (!admin) {
      return {
        success: false,
        message: '账号或密码错误',
      };
    }

    // 生成 JWT Token
    const secret = process.env.JWT_SECRET || 'mock-admin-secret-key';
    const token = sign(
      {
        adminId: admin.admin_id,
        role: admin.role,
        account: admin.account,
      },
      secret,
      { expiresIn: '8h' }
    );

    const refreshToken = sign(
      {
        adminId: admin.admin_id,
        role: admin.role,
      },
      secret,
      { expiresIn: '7d' }
    );

    return {
      success: true,
      token,
      refresh_token: refreshToken,
      expires_in: 28800, // 8小时
      admin_info: {
        admin_id: admin.admin_id,
        name: admin.name,
        role: admin.role,
        account: admin.account,
      },
    };
  }

  /**
   * 使用数据库登录
   */
  private async loginWithDatabase(
    account: string,
    password: string
  ): Promise<LoginResult> {
    try {
      // 查询管理员
      const admin = await adminRepository.findByUsername(account);

      if (!admin) {
        return {
          success: false,
          message: '账号不存在',
        };
      }

      // 验证密码（实际应该使用 bcrypt 比对）
      // TODO: 实现 bcrypt 密码验证
      if (admin.password !== password) {
        return {
          success: false,
          message: '密码错误',
        };
      }

      // 检查账号状态
      if (admin.status !== 1) {
        return {
          success: false,
          message: '账号已被冻结',
        };
      }

      // 更新最后登录信息
      await adminRepository.updateLastLogin(admin.id!, '0.0.0.0');

      // 生成 JWT Token
      const secret = process.env.JWT_SECRET || 'mock-admin-secret-key';
      const token = sign(
        {
          adminId: admin.id,
          role: admin.role,
          account: admin.username,
        },
        secret,
        { expiresIn: '8h' }
      );

      const refreshToken = sign(
        {
          adminId: admin.id,
          role: admin.role,
        },
        secret,
        { expiresIn: '7d' }
      );

      return {
        success: true,
        token,
        refresh_token: refreshToken,
        expires_in: 28800,
        admin_info: {
          admin_id: admin.id!,
          name: admin.real_name || admin.username || '',
          role: admin.role || 'admin',
          account: admin.username || '',
        },
      };
    } catch (error: any) {
      console.error('[AuthService] 登录失败:', error);
      return {
        success: false,
        message: error.message || '登录失败',
      };
    }
  }

  /**
   * 验证 Token
   */
  verifyToken(token: string): {
    valid: boolean;
    data?: any;
    message?: string;
  } {
    try {
      const secret = process.env.JWT_SECRET || 'mock-admin-secret-key';
      const jwt = require('jsonwebtoken');
      const decoded = jwt.verify(token, secret);

      return {
        valid: true,
        data: decoded,
      };
    } catch (error: any) {
      return {
        valid: false,
        message: error.message || 'Token 无效',
      };
    }
  }

  /**
   * 刷新 Token
   */
  async refreshToken(refreshToken: string): Promise<{
    success: boolean;
    token?: string;
    message?: string;
  }> {
    try {
      const secret = process.env.JWT_SECRET || 'mock-admin-secret-key';
      const jwt = require('jsonwebtoken');
      const decoded: any = jwt.verify(refreshToken, secret);

      // 生成新的 access token
      const newToken = sign(
        {
          adminId: decoded.adminId,
          role: decoded.role,
        },
        secret,
        { expiresIn: '8h' }
      );

      return {
        success: true,
        token: newToken,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Refresh Token 无效',
      };
    }
  }
}

// 导出单例
export const authService = new AuthService();
export default authService;
