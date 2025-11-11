import { NextRequest, NextResponse } from 'next/server';

/**
 * 企业注册接口
 * POST /api/auth/register/enterprise
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, tax_number, password, contact_person, contact_phone, address } = body;

    // 模拟验证
    if (!name || !tax_number || !password || !contact_person || !contact_phone) {
      return NextResponse.json(
        {
          code: 40001,
          message: '必填字段不能为空',
          data: null,
        },
        { status: 400 }
      );
    }

    // 模拟税号重复校验
    if (tax_number === '91310115MA1K3B0B3G') {
      return NextResponse.json(
        {
          code: 40002,
          message: '该税号已被注册',
          data: null,
        },
        { status: 400 }
      );
    }

    // 模拟注册成功
    return NextResponse.json(
      {
        code: 0,
        message: '注册成功，请等待审核',
        data: {
          enterprise_id: Math.floor(Math.random() * 10000),
          status: 0, // 待审核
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
