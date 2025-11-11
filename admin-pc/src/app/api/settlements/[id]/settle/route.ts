import { NextRequest, NextResponse } from 'next/server';
import type { ApiResponse } from '@/types/api';

/**
 * POST /api/settlements/[id]/settle - 单笔结算
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    console.log('单笔结算:', id);

    // 模拟结算处理
    const response: ApiResponse<null> = {
      code: 0,
      message: '结算成功',
      data: null,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('结算失败:', error);
    return NextResponse.json(
      {
        code: 500,
        message: '结算失败',
        data: null,
      },
      { status: 500 }
    );
  }
}
