import { NextRequest, NextResponse } from 'next/server';
import { invoiceService } from '@/lib/services/InvoiceService';
import type { ApiResponse } from '@/types/api';

/**
 * GET /api/invoices - 获取发票列表
 * 自动根据环境切换 Mock 数据或数据库数据
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const status = searchParams.get('status');
    const type = searchParams.get('type');
    const enterprise_name = searchParams.get('enterprise_name');
    const start_date = searchParams.get('start_date');
    const end_date = searchParams.get('end_date');

    // 使用服务层获取数据（自动切换数据源）
    const data = await invoiceService.getInvoiceList({
      page,
      limit,
      status: status ? parseInt(status) : undefined,
      type: type ? parseInt(type) : undefined,
      start_date,
      end_date,
    });

    // 转换数据格式为驼峰命名（兼容旧页面）
    const items = data.items.map((invoice: any) => ({
      id: invoice.id,
      enterpriseId: invoice.enterprise_id,
      enterpriseName: invoice.enterprise?.name || '',
      enterpriseTaxNumber: invoice.enterprise?.tax_number || '',
      invoiceNo: invoice.invoice_no,
      amount: invoice.amount,
      taxRate: invoice.tax_rate,
      taxAmount: invoice.tax_amount,
      totalAmount: invoice.total_amount,
      type: invoice.type,
      content: invoice.content,
      status: invoice.status,
      createdAt: new Date(invoice.created_at).toLocaleString('zh-CN'),
      issuedAt: invoice.issued_at ? new Date(invoice.issued_at).toLocaleString('zh-CN') : null,
    }));

    const response: ApiResponse<any> = {
      code: 0,
      message: 'Success',
      data: {
        items,
        total: data.total,
        page: data.page,
        limit: data.limit,
        hasMore: data.hasMore,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('获取发票列表失败:', error);
    return NextResponse.json(
      {
        code: 500,
        message: '获取发票列表失败',
        data: null,
      },
      { status: 500 }
    );
  }
}
