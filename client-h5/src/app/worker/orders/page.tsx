'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Tabs,
  Card,
  Button,
  Tag,
  Empty,
  Spin,
  Message,
} from '@arco-design/web-react';
import {
  IconLocation,
  IconCalendar,
  IconClockCircle,
} from '@arco-design/web-react/icon';
import { get } from '@/lib/api';
import StatusTag from '@/components/common/StatusTag';

const TabPane = Tabs.TabPane;

interface Order {
  id: string;
  demand_id: string;
  demand_title: string;
  enterprise_name: string;
  status: 'pending' | 'confirmed' | 'in_progress' | 'submitted' | 'completed' | 'cancelled';
  salary_amount: number;
  salary_type: string;
  work_address: string;
  start_date: string;
  end_date: string;
  created_at: string;
  can_submit: boolean;
}

export default function WorkerOrdersPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('all');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  // 加载订单列表
  const loadOrders = async (status?: string) => {
    setLoading(true);
    try {
      // 状态映射：pending-1, in_progress-1, submitted-2, completed-3
      const statusMap: Record<string, number | undefined> = {
        all: undefined,
        pending: 1,
        in_progress: 1,
        completed: 3,
      };

      const response = await get('/orders', {
        params: {
          user_type: 'worker',
          status: statusMap[status || 'all'],
          page: 1,
          limit: 20,
        },
      });
      setOrders(response.data?.items || []);
    } catch (error: any) {
      Message.error(error.response?.data?.message || '加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders(activeTab);
  }, [activeTab]);

  // 订单卡片
  const OrderCard = ({ order }: { order: Order }) => (
    <Card
      className="mb-4 hover:shadow-lg transition-shadow cursor-pointer"
      bordered
      onClick={() => router.push(`/worker/orders/${order.id}`)}
    >
      <div className="space-y-3">
        {/* 标题和状态 */}
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              {order.demand_title}
            </h3>
            <p className="text-sm text-gray-600">{order.enterprise_name}</p>
          </div>
          <StatusTag status={order.status} type="order" />
        </div>

        {/* 薪酬信息 */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-3">
          <div className="flex justify-between items-center">
            <span className="text-gray-600 text-sm">薪酬</span>
            <span className="text-green-600 text-xl font-bold">
              ¥{order.salary_amount}
              <span className="text-sm font-normal text-gray-600">
                /{order.salary_type === 'hourly' ? '小时' : order.salary_type === 'daily' ? '天' : '月'}
              </span>
            </span>
          </div>
        </div>

        {/* 详细信息 */}
        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex items-center">
            <IconLocation className="mr-2 text-green-500" />
            <span className="flex-1 truncate">{order.work_address}</span>
          </div>
          
          <div className="flex items-center">
            <IconCalendar className="mr-2 text-green-500" />
            <span>
              {order.start_date} 至 {order.end_date}
            </span>
          </div>

          <div className="flex items-center">
            <IconClockCircle className="mr-2 text-green-500" />
            <span>创建时间：{order.created_at}</span>
          </div>
        </div>

        {/* 操作按钮 */}
        {order.status === 'in_progress' && order.can_submit && (
          <div className="flex gap-2 pt-3 border-t">
            <Button
              type="primary"
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                router.push(`/worker/orders/${order.id}/submit`);
              }}
              className="flex-1"
            >
              提交完成
            </Button>
          </div>
        )}

        {order.status === 'completed' && (
          <div className="flex gap-2 pt-3 border-t">
            <Button
              type="outline"
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                router.push(`/worker/orders/${order.id}/evaluate`);
              }}
            >
              评价企业
            </Button>
          </div>
        )}
      </div>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* 头部 */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="px-4 py-4">
          <h1 className="text-xl font-bold text-gray-800 mb-3">我的订单</h1>

          <Tabs activeTab={activeTab} onChange={setActiveTab}>
            <TabPane key="all" title="全部" />
            <TabPane key="pending" title="待确认" />
            <TabPane key="in_progress" title="进行中" />
            <TabPane key="completed" title="已完成" />
          </Tabs>
        </div>
      </div>

      {/* 内容区域 */}
      <div className="p-4">
        <Spin loading={loading} style={{ display: 'block' }}>
          {orders.length === 0 ? (
            <Empty
              description={
                <div className="text-center">
                  <p className="text-gray-500 mb-4">暂无订单</p>
                  <Button
                    type="primary"
                    onClick={() => router.push('/worker/demands')}
                  >
                    去找工作
                  </Button>
                </div>
              }
            />
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <OrderCard key={order.id} order={order} />
              ))}
            </div>
          )}
        </Spin>
      </div>
    </div>
  );
}
