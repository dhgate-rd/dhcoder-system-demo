import { NextRequest, NextResponse } from 'next/server';
import type { ApiResponse } from '@/types/api';

/**
 * POST /api/invoices/[id]/issue - 开具发票
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    const body = await request.json();
    const { invoice_no, invoiceNo } = body;
    const finalInvoiceNo = invoice_no || invoiceNo;

    console.log('开具发票:', { id, invoice_no: finalInvoiceNo });

    const response: ApiResponse<null> = {
      code: 0,
      message: '开票成功',
      data: null,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('开票失败:', error);
    return NextResponse.json(
      {
        code: 500,
        message: '开票失败',
        data: null,
      },
      { status: 500 }
    );
  }
}
