import { NextResponse } from 'next/server';
import { mockSettlementStatistics } from '@/lib/mock/settlements';
import type { ApiResponse } from '@/types/api';
import type { SettlementStatistics } from '@/types/settlement';

/**
 * GET /api/settlements/statistics - 获取结算统计
 */
export async function GET() {
  try {
    const response: ApiResponse<SettlementStatistics> = {
      code: 0,
      message: 'Success',
      data: mockSettlementStatistics,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('获取结算统计失败:', error);
    return NextResponse.json(
      {
        code: 500,
        message: '获取结算统计失败',
        data: null,
      },
      { status: 500 }
    );
  }
}
