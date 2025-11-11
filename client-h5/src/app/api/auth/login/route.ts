import { NextRequest, NextResponse } from 'next/server';
import { sign } from 'jsonwebtoken';

/**
 * 用户登录接口（企业端和工人端通用）
 * POST /api/auth/login
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { account, password, user_type } = body;

    // 模拟验证
    if (!account || !password || !user_type) {
      return NextResponse.json(
        {
          code: 40001,
          message: '账号、密码和用户类型不能为空',
          data: null,
        },
        { status: 400 }
      );
    }

    // 模拟账号密码验证
    const mockUsers = {
      enterprise: {
        account: 'admin',
        password: '123456',
        user_id: 1001,
        name: '示例科技有限公司',
      },
      worker: {
        account: 'admin',
        password: '123456',
        user_id: 2001,
        name: '张三',
      },
    };

    const mockUser = mockUsers[user_type as keyof typeof mockUsers];

    if (!mockUser || account !== mockUser.account || password !== mockUser.password) {
      return NextResponse.json(
        {
          code: 40101,
          message: '账号或密码错误',
          data: null,
        },
        { status: 401 }
      );
    }

    // 生成模拟JWT Token
    const secret = process.env.JWT_SECRET || 'mock-secret-key';
    const token = sign(
      {
        userId: mockUser.user_id,
        userType: user_type,
        account: account,
      },
      secret,
      { expiresIn: '2h' }
    );

    const refreshToken = sign(
      {
        userId: mockUser.user_id,
        userType: user_type,
      },
      secret,
      { expiresIn: '7d' }
    );

    // 返回登录成功
    return NextResponse.json(
      {
        code: 0,
        message: '登录成功',
        data: {
          token,
          refresh_token: refreshToken,
          expires_in: 7200,
          user_info: {
            user_id: mockUser.user_id,
            name: mockUser.name,
            user_type: user_type,
          },
        },
      },
      { status: 200 }
    );
  } catch (error) {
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
