import { NextRequest, NextResponse } from 'next/server';
import { enterpriseService } from '@/lib/services/EnterpriseService';

/**
 * 获取企业列表
 * GET /api/enterprises?page=1&limit=10&status=1&keyword=示例
 * 自动根据环境切换 Mock 数据或数据库数据
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status');
    const keyword = searchParams.get('keyword');

    // 使用服务层获取数据（自动切换数据源）
    const data = await enterpriseService.getEnterpriseList({
      page,
      limit,
      status: status ? parseInt(status) : undefined,
      keyword: keyword || undefined,
    });

    return NextResponse.json({
      code: 0,
      message: 'Success',
      data,
    });
  } catch (error) {
    console.error('获取企业列表失败:', error);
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
