import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/demands/[id]/responses/[responseId]/reject
 * 拒绝工人响应
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string; responseId: string } }
) {
  try {
    const { id: demandId, responseId } = params;

    console.log(`拒绝响应 ${responseId}，需求 ${demandId}`);

    // 模拟延迟
    await new Promise((resolve) => setTimeout(resolve, 500));

    return NextResponse.json({
      message: '已拒绝',
    });
  } catch (error) {
    console.error('拒绝响应失败:', error);
    return NextResponse.json(
      {
        message: '操作失败',
      },
      { status: 500 }
    );
  }
}
