import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/enterprise/reports/export
 * 导出企业统计报表（Mock 数据）
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const type = searchParams.get('type') || 'monthly';
  const startDate = searchParams.get('start_date');
  const endDate = searchParams.get('end_date');

  console.log('导出报表请求参数:', { type, startDate, endDate });

  // 生成简单的 CSV 格式数据（实际项目中应该生成 Excel）
  const csvContent = generateCSV(type);

  // 返回 blob 数据
  return new NextResponse(csvContent, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="report_${type}_${Date.now()}.csv"`,
    },
  });
}

/**
 * 生成 CSV 格式的报表数据
 */
function generateCSV(type: string) {
  const csv = `统计报表 - ${getTypeName(type)}

需求统计
状态,数量
总需求数,25
已发布,3
进行中,8
已完成,12
已取消,2
完成率,48%

用工统计
类别,数量
总用工人数,45
普工,20
技工,15
管理,10

费用统计
项目,金额（元）
总支出,156800
工人薪酬,125000
平台服务费,25000
代扣税费,6800

生成时间: ${new Date().toLocaleString('zh-CN')}
`;

  return csv;
}

/**
 * 获取报表类型名称
 */
function getTypeName(type: string): string {
  const typeNames: Record<string, string> = {
    daily: '日报',
    weekly: '周报',
    monthly: '月报',
    yearly: '年报',
  };
  return typeNames[type] || '月报';
}
