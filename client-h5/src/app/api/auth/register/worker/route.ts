import { NextRequest, NextResponse } from 'next/server';

/**
 * 工人注册接口
 * POST /api/auth/register/worker
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, phone, password, id_card_no, verification_code } = body;

    // 模拟验证
    if (!name || !phone || !password || !id_card_no) {
      return NextResponse.json(
        {
          code: 40001,
          message: '必填字段不能为空',
          data: null,
        },
        { status: 400 }
      );
    }

    // 模拟验证码校验
    if (verification_code !== '123456') {
      return NextResponse.json(
        {
          code: 40003,
          message: '验证码错误',
          data: null,
        },
        { status: 400 }
      );
    }

    // 模拟手机号重复校验
    if (phone === '13800138000') {
      return NextResponse.json(
        {
          code: 40004,
          message: '该手机号已被注册',
          data: null,
        },
        { status: 400 }
      );
    }

    // 模拟注册成功
    return NextResponse.json(
      {
        code: 0,
        message: '注册成功',
        data: {
          worker_id: Math.floor(Math.random() * 10000),
          auth_status: 0, // 未认证
        },
      },
      { status: 201 }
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
