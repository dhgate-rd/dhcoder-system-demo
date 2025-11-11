import { NextRequest, NextResponse } from 'next/server';
import { generateMockSettlementDetail } from '@/lib/mock/settlements';
import type { ApiResponse } from '@/types/api';
import type { SettlementDetail } from '@/types/settlement';

/**
 * GET /api/settlements/[id] - 获取结算详情
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id);
    const settlementDetail = generateMockSettlementDetail(id);

    const response: ApiResponse<SettlementDetail> = {
      code: 0,
      message: 'Success',
      data: settlementDetail,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('获取结算详情失败:', error);
    return NextResponse.json(
      {
        code: 500,
        message: '获取结算详情失败',
        data: null,
      },
      { status: 500 }
    );
  }
}
