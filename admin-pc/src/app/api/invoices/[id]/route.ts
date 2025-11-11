import { NextRequest, NextResponse } from 'next/server';

// 模拟发票详情数据（简化版）
const mockInvoiceDetails: Record<string, any> = {
  '1': {
    id: 1,
    enterprise_id: 1001,
    enterprise_name: '示例科技有限公司',
    enterprise_tax_number: '91310115MA1K3B0B3G',
    enterprise_address: '上海市浦东新区张江高科技园区XX路100号',
    enterprise_phone: '021-12345678',
    enterprise_bank: '工商银行上海分行',
    enterprise_account: '622202******1234',
    invoice_no: null,
    amount: 10000.0,
    tax_rate: 0.06,
    tax_amount: 600.0,
    total_amount: 10600.0,
    type: 2, // 专票
    content: '人力资源服务费',
    status: 0, // 待审核
    remark: '请尽快开具',
    created_at: '2024-07-26T14:00:00Z',
    updated_at: '2024-07-26T14:00:00Z',
    issued_at: null,
  },
  '2': {
    id: 2,
    enterprise_id: 1002,
    enterprise_name: '快乐搬家公司',
    enterprise_tax_number: '91110108MA01K3B0B4H',
    enterprise_address: '北京市朝阳区建国路88号',
    enterprise_phone: '010-87654321',
    enterprise_bank: '建设银行北京分行',
    enterprise_account: '622202******5678',
    invoice_no: 'INV202407250001',
    amount: 5000.0,
    tax_rate: 0.06,
    tax_amount: 300.0,
    total_amount: 5300.0,
    type: 1, // 普票
    content: '人力资源服务费',
    status: 2, // 已开票
    remark: null,
    created_at: '2024-07-25T10:00:00Z',
    updated_at: '2024-07-25T15:30:00Z',
    issued_at: '2024-07-25T15:30:00Z',
  },
};

/**
 * 获取发票详情
 * GET /api/invoices/[id]
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const invoice = mockInvoiceDetails[id];

    if (!invoice) {
      return NextResponse.json(
        {
          code: 40401,
          message: '发票不存在',
          data: null,
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      code: 0,
      message: 'Success',
      data: invoice,
    });
  } catch (error) {
    return NextResponse.json(
      {
        code: 50000,
        message: '服务器错误',
        data: null,
      },
      { status: 500 }
    );
  }
}

/**
 * 审核发票并开具
 * PUT /api/invoices/[id]
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const { action, reject_reason } = body; // action: 'approve' | 'reject' | 'issue'

    const invoice = mockInvoiceDetails[id];

    if (!invoice) {
      return NextResponse.json(
        {
          code: 40401,
          message: '发票不存在',
          data: null,
        },
        { status: 404 }
      );
    }

    if (action === 'approve') {
      // 审核通过
      invoice.status = 1; // 待开票
      invoice.updated_at = new Date().toISOString();

      return NextResponse.json({
        code: 0,
        message: '审核通过',
        data: invoice,
      });
    } else if (action === 'reject') {
      // 审核不通过
      if (!reject_reason) {
        return NextResponse.json(
          {
            code: 40001,
            message: '请填写拒绝原因',
            data: null,
          },
          { status: 400 }
        );
      }

      invoice.status = 4; // 审核不通过
      invoice.reject_reason = reject_reason;
      invoice.updated_at = new Date().toISOString();

      return NextResponse.json({
        code: 0,
        message: '已拒绝',
        data: invoice,
      });
    } else if (action === 'issue') {
      // 开具发票
      if (invoice.status !== 1) {
        return NextResponse.json(
          {
            code: 40002,
            message: '只能对待开票状态的发票进行开票',
            data: null,
          },
          { status: 400 }
        );
      }

      // 模拟生成发票号
      invoice.invoice_no = `INV${Date.now()}`;
      invoice.status = 2; // 已开票
      invoice.issued_at = new Date().toISOString();
      invoice.updated_at = new Date().toISOString();

      return NextResponse.json({
        code: 0,
        message: '发票开具成功',
        data: invoice,
      });
    } else {
      return NextResponse.json(
        {
          code: 40001,
          message: '无效的操作',
          data: null,
        },
        { status: 400 }
      );
    }
  } catch (error) {
    return NextResponse.json(
      {
        code: 50000,
        message: '服务器错误',
        data: null,
      },
      { status: 500 }
    );
  }
}
