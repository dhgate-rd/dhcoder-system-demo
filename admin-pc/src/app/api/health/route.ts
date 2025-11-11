/**
 * 健康检查接口
 * 用于检查服务和数据源状态
 */

import { NextResponse } from 'next/server';
import { dataSource } from '@/lib/db/dataSource';
import { dbManager } from '@/lib/db/mysql';

export async function GET() {
  try {
    // 获取数据源配置
    const config = dataSource.getConfig();

    // 检查数据源健康状态
    const dataSourceHealth = await dataSource.healthCheck();

    // 获取数据库连接池状态（仅数据库模式）
    let dbPoolStatus = null;
    if (dataSource.isDatabase()) {
      dbPoolStatus = dbManager.getPoolStatus();
    }

    const response = {
      code: 0,
      message: 'Health Check',
      data: {
        status: dataSourceHealth.status === 'healthy' ? 'ok' : 'error',
        timestamp: new Date().toISOString(),
        environment: {
          nodeEnv: process.env.NODE_ENV,
          publicEnv: process.env.NEXT_PUBLIC_ENV,
        },
        dataSource: {
          type: config.type,
          status: dataSourceHealth.status,
          message: dataSourceHealth.message,
        },
        database: dataSource.isDatabase()
          ? {
              isConnected: dbPoolStatus?.isConnected || false,
              host: dbPoolStatus?.config?.host,
              database: dbPoolStatus?.config?.database,
            }
          : null,
      },
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('[Health Check] 检查失败:', error);
    return NextResponse.json(
      {
        code: 500,
        message: 'Health Check Failed',
        data: {
          status: 'error',
          error: error.message,
          timestamp: new Date().toISOString(),
        },
      },
      { status: 500 }
    );
  }
}
