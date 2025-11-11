import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/lib/services/AuthService';

/**
 * 管理员登录接口
 * POST /api/auth/login
 * 自动根据环境切换 Mock 数据或数据库数据
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { account, password } = body;

    // 使用服务层登录（自动切换数据源）
    const result = await authService.adminLogin({ account, password });

    if (!result.success) {
      const statusCode = result.message?.includes('为空') ? 400 : 401;
      return NextResponse.json(
        {
          code: statusCode === 400 ? 40001 : 40101,
          message: result.message,
          data: null,
        },
        { status: statusCode }
      );
    }

    return NextResponse.json(
      {
        code: 0,
        message: '登录成功',
        data: {
          token: result.token,
          refresh_token: result.refresh_token,
          expires_in: result.expires_in,
          admin_info: result.admin_info,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('管理员登录失败:', error);
    return NextResponse.json(
      {
        code: 50000,
        message: '服务器错误',
        data: null,
      },
      { status: 500 }
    );
  }
}
