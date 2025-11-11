import { NextRequest, NextResponse } from 'next/server';
import { settlementService } from '@/lib/services/SettlementService';
import type { ApiResponse } from '@/types/api';

/**
 * GET /api/settlements - 获取结算列表
 * 自动根据环境切换 Mock 数据或数据库数据
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const status = searchParams.get('status');
    const worker_name = searchParams.get('worker_name');
    const start_date = searchParams.get('start_date');
    const end_date = searchParams.get('end_date');

    // 使用服务层获取数据（自动切换数据源）
    const data = await settlementService.getSettlementList({
      page,
      limit,
      status: status ? parseInt(status) : undefined,
      start_date,
      end_date,
    });

    // 转换数据格式为驼峰命名（兼容旧页面）
    const items = data.items.map((settlement: any) => ({
      id: settlement.id,
      orderId: settlement.order_id,
      demandTitle: settlement.order?.demand_title || '',
      workerId: settlement.worker_id,
      workerName: settlement.worker?.name || '',
      workerPhone: settlement.worker?.phone || '',
      idCardNo: settlement.worker?.id_card_no || '',
      grossAmount: settlement.gross_amount,
      tax: settlement.tax_amount,
      netAmount: settlement.net_amount,
      bankAccount: settlement.settlement_account,
      status: settlement.status,
      orderCompletedAt: settlement.created_at,
      settledAt: settlement.settled_at,
      createdAt: new Date(settlement.created_at).toLocaleString('zh-CN'),
      updatedAt: new Date(settlement.created_at).toLocaleString('zh-CN'),
    }));

    const response: ApiResponse<any> = {
      code: 0,
      message: 'Success',
      data: {
        items,
        total: data.total,
        page: data.page,
        limit: data.limit,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('获取结算列表失败:', error);
    return NextResponse.json(
      {
        code: 500,
        message: '获取结算列表失败',
        data: null,
      },
      { status: 500 }
    );
  }
}


