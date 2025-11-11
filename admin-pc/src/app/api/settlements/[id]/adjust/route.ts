import { NextRequest, NextResponse } from 'next/server';
import type { ApiResponse } from '@/types/api';

/**
 * POST /api/settlements/[id]/adjust - 调整结算金额
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    const body = await request.json();
    const { gross_amount, tax_amount, remark } = body;

    console.log('调整结算金额:', { id, gross_amount, tax_amount, remark });

    const response: ApiResponse<null> = {
      code: 0,
      message: '调整成功',
      data: null,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('调整失败:', error);
    return NextResponse.json(
      {
        code: 500,
        message: '调整失败',
        data: null,
      },
      { status: 500 }
    );
  }
}
