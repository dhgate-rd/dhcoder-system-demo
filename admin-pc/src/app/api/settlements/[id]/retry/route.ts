import { NextRequest, NextResponse } from 'next/server';
import type { ApiResponse } from '@/types/api';

/**
 * POST /api/settlements/[id]/retry - 重试结算
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    console.log('重试结算:', id);

    const response: ApiResponse<null> = {
      code: 0,
      message: '重试成功',
      data: null,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('重试失败:', error);
    return NextResponse.json(
      {
        code: 500,
        message: '重试失败',
        data: null,
      },
      { status: 500 }
    );
  }
}
