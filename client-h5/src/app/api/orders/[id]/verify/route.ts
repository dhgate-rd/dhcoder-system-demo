import { NextRequest, NextResponse } from 'next/server';

/**
 * 订单验收接口
 * POST /api/orders/[id]/verify
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const { 
      verify_result, // 'pass' | 'reject'
      verify_remark, // 验收备注
      actual_work_days, // 实际工作天数
      actual_amount, // 实际应付金额
      reject_reason, // 拒绝原因（如果拒绝）
    } = body;

    // 验证必填字段
    if (!verify_result) {
      return NextResponse.json(
        { error: '请选择验收结果' },
        { status: 400 }
      );
    }

    if (verify_result === 'pass' && (!actual_work_days || !actual_amount)) {
      return NextResponse.json(
        { error: '验收通过时，实际工作天数和实际金额不能为空' },
        { status: 400 }
      );
    }

    if (verify_result === 'reject' && !reject_reason) {
      return NextResponse.json(
        { error: '验收拒绝时，请填写拒绝原因' },
        { status: 400 }
      );
    }

    // TODO: 实际应该从数据库获取订单
    // 模拟验收成功
    const verifyData = {
      order_id: id,
      verify_result,
      verify_remark,
      actual_work_days,
      actual_amount,
      reject_reason,
      verified_at: new Date().toISOString(),
    };

    // TODO: 实际应该更新数据库订单状态
    // 验收通过：status = 'completed'
    // 验收拒绝：status = 'rejected'

    return NextResponse.json({
      message: verify_result === 'pass' ? '验收通过，订单已完成' : '已拒绝该订单',
      data: verifyData,
    });
  } catch (error) {
    console.error('Order verify API Error:', error);
    return NextResponse.json(
      { error: '验收失败，请重试' },
      { status: 500 }
    );
  }
}
