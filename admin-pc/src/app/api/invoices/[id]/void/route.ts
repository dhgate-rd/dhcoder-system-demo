import { NextRequest, NextResponse } from 'next/server';
import type { ApiResponse } from '@/types/api';

/**
 * POST /api/invoices/[id]/void - 作废发票
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    const body = await request.json();
    const { reason } = body;

    console.log('作废发票:', { id, reason });

    const response: ApiResponse<null> = {
      code: 0,
      message: '作废成功',
      data: null,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('作废失败:', error);
    return NextResponse.json(
      {
        code: 500,
        message: '作废失败',
        data: null,
      },
      { status: 500 }
    );
  }
}
