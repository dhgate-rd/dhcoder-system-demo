'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  Button,
  Tag,
  Empty,
  Spin,
  Message,
} from '@arco-design/web-react';
import { IconPlus } from '@arco-design/web-react/icon';

export default function EnterpriseDemandsSimplePage() {
  const router = useRouter();
  const [demands, setDemands] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // 加载需求列表
  const loadDemands = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/demands?page=1&limit=20');
      const result = await response.json();
      
      console.log('API 完整响应:', result);
      
      if (result.code === 0 && result.data && result.data.items) {
        setDemands(result.data.items);
        Message.success('加载成功');
      } else {
        Message.error('数据格式错误');
      }
    } catch (error) {
      console.error('加载失败:', error);
      Message.error('加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDemands();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 头部 */}
      <div className="bg-white shadow-sm p-4">
        <div className="flex justify-between items-center">
          <h1 className="text-xl font-bold">我的需求（简化版）</h1>
          <Button
            type="primary"
            icon={<IconPlus />}
            onClick={() => router.push('/enterprise/demands/create')}
          >
            发布需求
          </Button>
        </div>
      </div>

      {/* 内容区域 */}
      <div className="p-4">
        <Spin loading={loading}>
          {demands.length === 0 ? (
            <Empty description="暂无需求" />
          ) : (
            <div className="space-y-4">
              {demands.map((demand: any) => (
                <Card
                  key={demand.id}
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  bordered
                  onClick={() => router.push(`/enterprise/demands/${demand.id}`)}
                >
                  <h3 className="text-lg font-semibold mb-2">{demand.title}</h3>
                  
                  <div className="flex gap-2 mb-3">
                    <Tag color="blue">
                      {demand.status === 1 ? '已发布' : demand.status === 2 ? '进行中' : '其他'}
                    </Tag>
                    <Tag>{demand.category}</Tag>
                  </div>
                  
                  <div className="bg-blue-50 rounded p-3 mb-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">薪酬</span>
                      <span className="text-blue-600 text-xl font-bold">
                        ¥{demand.salary_amount || 0}
                      </span>
                    </div>
                  </div>
                  
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>需求人数：{demand.num_workers || demand.worker_count}人</p>
                    <p>工作地址：{demand.work_address || demand.address}</p>
                    <p>时间：{demand.start_date} 至 {demand.end_date}</p>
                    {demand.response_count > 0 && (
                      <p className="text-blue-600">已有{demand.response_count}人响应</p>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </Spin>
      </div>
      
      <div className="p-4 text-center text-sm text-gray-500">
        <p>这是简化测试版本</p>
        <Button
          type="text"
          onClick={() => router.push('/enterprise/demands')}
        >
          返回完整版
        </Button>
      </div>
    </div>
  );
}
