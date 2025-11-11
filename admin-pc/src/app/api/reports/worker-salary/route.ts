import { NextRequest, NextResponse } from 'next/server';
import { reportService } from '@/lib/services/ReportService';

/**
 * 导出工人薪酬统计报表
 * GET /api/reports/worker-salary?month=2024-07&export=true
 * 自动根据环境切换 Mock 数据或数据库数据
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const month = searchParams.get('month'); // 格式: 2024-07
    const exportFormat = searchParams.get('export'); // true 表示导出
    const keyword = searchParams.get('keyword'); // 搜索工人姓名

    const params = {
      month: month || undefined,
      keyword: keyword || undefined,
    };

    // 导出模式
    if (exportFormat === 'true') {
      const result = await reportService.exportWorkerSalaryReport(params);

      if (!result.success) {
        return NextResponse.json(
          {
            code: 50001,
            message: result.message || '导出失败',
            data: null,
          },
          { status: 500 }
        );
      }

      return NextResponse.json({
        code: 0,
        message: '导出成功',
        data: {
          download_url: result.download_url,
          file_name: result.file_name,
        },
      });
    }

    // 查询模式
    const reportData = await reportService.getWorkerSalaryReport(params);

    return NextResponse.json({
      code: 0,
      message: 'Success',
      data: reportData,
    });
  } catch (error) {
    console.error('获取工人薪酬报表失败:', error);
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
