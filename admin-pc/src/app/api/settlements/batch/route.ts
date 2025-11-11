import { NextRequest, NextResponse } from 'next/server';
import type { ApiResponse } from '@/types/api';

/**
 * POST /api/settlements/batch - 批量结算（兼容旧API）
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { orderIds, settlement_ids } = body;
    const ids = orderIds || settlement_ids;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        {
          code: 40001,
          message: '请选择要结算的记录',
          data: null,
        },
        { status: 400 }
      );
    }

    // 模拟批量结算处理
    console.log('批量结算:', ids);

    const response: ApiResponse<any> = {
      code: 0,
      message: '批量结算成功',
      data: {
        settled_count: ids.length,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('批量结算失败:', error);
    return NextResponse.json(
      {
        code: 500,
        message: '批量结算失败',
        data: null,
      },
      { status: 500 }
    );
  }
}
