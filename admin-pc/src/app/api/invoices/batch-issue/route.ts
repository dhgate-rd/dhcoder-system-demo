import { NextRequest, NextResponse } from 'next/server';
import type { ApiResponse } from '@/types/api';

/**
 * POST /api/invoices/batch-issue - 批量开具发票
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { invoice_ids } = body;

    if (!invoice_ids || !Array.isArray(invoice_ids) || invoice_ids.length === 0) {
      return NextResponse.json(
        {
          code: 40001,
          message: '请选择要开票的记录',
          data: null,
        },
        { status: 400 }
      );
    }

    console.log('批量开票:', invoice_ids);

    const response: ApiResponse<any> = {
      code: 0,
      message: '批量开票成功',
      data: {
        issued_count: invoice_ids.length,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('批量开票失败:', error);
    return NextResponse.json(
      {
        code: 500,
        message: '批量开票失败',
        data: null,
      },
      { status: 500 }
    );
  }
}
