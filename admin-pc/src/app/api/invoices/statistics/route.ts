import { NextResponse } from 'next/server';
import { mockInvoiceStatistics } from '@/lib/mock/invoices';
import type { ApiResponse } from '@/types/api';
import type { InvoiceStatistics } from '@/types/invoice';

/**
 * GET /api/invoices/statistics - 获取发票统计
 */
export async function GET() {
  try {
    const response: ApiResponse<InvoiceStatistics> = {
      code: 0,
      message: 'Success',
      data: mockInvoiceStatistics,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('获取发票统计失败:', error);
    return NextResponse.json(
      {
        code: 500,
        message: '获取发票统计失败',
        data: null,
      },
      { status: 500 }
    );
  }
}
