import { NextRequest, NextResponse } from 'next/server';
import type { ApiResponse } from '@/types/api';

/**
 * POST /api/invoices/[id]/review - 审核发票
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    const body = await request.json();
    const { approved, remark } = body;

    console.log('审核发票:', { id, approved, remark });

    const response: ApiResponse<null> = {
      code: 0,
      message: approved ? '审核通过' : '审核不通过',
      data: null,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('审核失败:', error);
    return NextResponse.json(
      {
        code: 500,
        message: '审核失败',
        data: null,
      },
      { status: 500 }
    );
  }
}
