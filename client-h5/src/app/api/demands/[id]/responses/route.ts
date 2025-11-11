import { NextRequest, NextResponse } from 'next/server';

/**
 * 工人响应接口
 */
interface WorkerResponse {
  id: string;
  worker_id: string;
  worker_name: string;
  worker_avatar: string;
  worker_rating: number;
  worker_completed_orders: number;
  phone: string;
  message: string;
  status: 'pending' | 'accepted' | 'rejected';
  created_at: string;
}

// 存储响应数据，用于模拟状态更新
const responsesStore = new Map<string, WorkerResponse[]>();

/**
 * 生成 Mock 工人响应数据
 */
function generateMockResponses(demandId: string): WorkerResponse[] {
  // 如果已经有数据，直接返回
  if (responsesStore.has(demandId)) {
    return responsesStore.get(demandId)!;
  }

  const now = new Date();
  
  const responses: WorkerResponse[] = [
    {
      id: 'resp_001',
      worker_id: 'worker_001',
      worker_name: '张师傅',
      worker_avatar: '',
      worker_rating: 4.8,
      worker_completed_orders: 156,
      phone: '13800138001',
      message: '您好，我有5年的仓库管理经验，熟悉各类物流系统操作，工作认真负责，可以立即上岗。',
      status: 'pending',
      created_at: new Date(now.getTime() - 2 * 60 * 60 * 1000).toLocaleString('zh-CN'),
    },
    {
      id: 'resp_002',
      worker_id: 'worker_002',
      worker_name: '李明',
      worker_avatar: '',
      worker_rating: 4.9,
      worker_completed_orders: 203,
      phone: '13800138002',
      message: '我在多家工厂做过普工，能吃苦耐劳，服从管理，期待与贵公司合作。',
      status: 'pending',
      created_at: new Date(now.getTime() - 4 * 60 * 60 * 1000).toLocaleString('zh-CN'),
    },
    {
      id: 'resp_003',
      worker_id: 'worker_003',
      worker_name: '王建国',
      worker_avatar: '',
      worker_rating: 4.7,
      worker_completed_orders: 98,
      phone: '13800138003',
      message: '有电工证和焰工证，从事相关工作8年，技术过硬，安全意识强。',
      status: 'accepted',
      created_at: new Date(now.getTime() - 6 * 60 * 60 * 1000).toLocaleString('zh-CN'),
    },
    {
      id: 'resp_004',
      worker_id: 'worker_004',
      worker_name: '刘强',
      worker_avatar: '',
      worker_rating: 4.6,
      worker_completed_orders: 125,
      phone: '13800138004',
      message: '做过多年搬运工作，身体素质好，能够胜任重体力劳动。',
      status: 'pending',
      created_at: new Date(now.getTime() - 8 * 60 * 60 * 1000).toLocaleString('zh-CN'),
    },
    {
      id: 'resp_005',
      worker_id: 'worker_005',
      worker_name: '陈师傅',
      worker_avatar: '',
      worker_rating: 4.5,
      worker_completed_orders: 67,
      phone: '13800138005',
      message: '厨师证在手，擅长大锅菜，有多年食堂工作经验。',
      status: 'rejected',
      created_at: new Date(now.getTime() - 12 * 60 * 60 * 1000).toLocaleString('zh-CN'),
    },
    {
      id: 'resp_006',
      worker_id: 'worker_006',
      worker_name: '赵小华',
      worker_avatar: '',
      worker_rating: 4.9,
      worker_completed_orders: 234,
      phone: '13800138006',
      message: '保安证齐全，退伍军人，责任心强，可接受夜班。',
      status: 'pending',
      created_at: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toLocaleString('zh-CN'),
    },
    {
      id: 'resp_007',
      worker_id: 'worker_007',
      worker_name: '孙建华',
      worker_avatar: '',
      worker_rating: 4.7,
      worker_completed_orders: 145,
      phone: '13800138007',
      message: '有叉车证，熟练操作各类叉车，安全驾驶记录良好。',
      status: 'pending',
      created_at: new Date(now.getTime() - 1.5 * 24 * 60 * 60 * 1000).toLocaleString('zh-CN'),
    },
    {
      id: 'resp_008',
      worker_id: 'worker_008',
      worker_name: '周师傅',
      worker_avatar: '',
      worker_rating: 4.8,
      worker_completed_orders: 178,
      phone: '13800138008',
      message: '从事机械维修10年，能够独立完成各类设备的维护保养。',
      status: 'pending',
      created_at: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toLocaleString('zh-CN'),
    },
  ];

  // 存储到 store
  responsesStore.set(demandId, responses);
  return responses;
}

/**
 * GET /api/demands/[id]/responses
 * 获取需求的工人响应列表
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const demandId = params.id;

    // 模拟延迟
    await new Promise((resolve) => setTimeout(resolve, 400));

    const responses = generateMockResponses(demandId);

    console.log(`获取需求 ${demandId} 的响应列表，共 ${responses.length} 条`);

    return NextResponse.json(responses);
  } catch (error) {
    console.error('获取响应列表失败:', error);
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
 * POST /api/demands/[id]/responses
 * 工人响应需求
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const { message } = body;

    // 模拟延迟
    await new Promise((resolve) => setTimeout(resolve, 300));

    const responses = generateMockResponses(id);
    const newResponse: WorkerResponse = {
      id: `resp_${Date.now()}`,
      worker_id: `worker_${Date.now()}`,
      worker_name: '新工人',
      worker_avatar: '',
      worker_rating: 4.5,
      worker_completed_orders: 0,
      phone: '13800138999',
      message: message || '我对这份工作很感兴趣',
      status: 'pending',
      created_at: new Date().toLocaleString('zh-CN'),
    };

    responses.push(newResponse);
    responsesStore.set(id, responses);

    return NextResponse.json(
      {
        message: '响应成功',
      },
      { status: 201 }
    );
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
