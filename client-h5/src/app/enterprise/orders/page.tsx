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
  IconUser,
} from '@arco-design/web-react/icon';
import api from '@/lib/api';
import StatusTag from '@/components/common/StatusTag';

const TabPane = Tabs.TabPane;

interface Order {
  id: string;
  demand_id: string;
  demand_title: string;
  worker_name: string;
  worker_phone: string;
  status: string;
  salary_amount: number;
  salary_type: string;
  work_address: string;
  start_date: string;
  end_date: string;
  created_at: string;
  is_submitted: boolean;
  can_verify: boolean;
}

export default function EnterpriseOrdersPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('all');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  // 加载订单列表
  const loadOrders = async (status?: string) => {
    setLoading(true);
    try {
      const response = await api.get('/orders', {
        params: { status: status === 'all' ? undefined : status, page: 1, page_size: 20 },
      });
      
      // API 直接返回数组数据
      const orderData = Array.isArray(response) ? response : [];
      
      console.log('订单数据:', orderData);
      console.log('订单数量:', orderData.length);
      
      setOrders(orderData);
    } catch (error) {
      console.error('加载订单失败:', error);
      Message.error('加载失败');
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
      onClick={() => router.push(`/enterprise/orders/${order.id}`)}
    >
      <div className="space-y-3">
        {/* 标题和状态 */}
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              {order.demand_title}
            </h3>
            <div className="flex items-center text-sm text-gray-600">
              <IconUser className="mr-1" />
              <span>工人：{order.worker_name}</span>
            </div>
          </div>
          <StatusTag status={order.status} type="order" />
        </div>

        {/* 薪酬信息 */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex justify-between items-center">
            <span className="text-gray-600 text-sm">薪酬</span>
            <span className="text-blue-600 text-xl font-bold">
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
            <IconLocation className="mr-2 text-blue-500" />
            <span className="flex-1 truncate">{order.work_address}</span>
          </div>
          
          <div className="flex items-center">
            <IconCalendar className="mr-2 text-blue-500" />
            <span>
              {order.start_date} 至 {order.end_date}
            </span>
          </div>
        </div>

        {/* 提示和操作 */}
        {order.is_submitted && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-2 text-sm text-orange-700">
            💡 工人已提交完成，请及时验收
          </div>
        )}

        {order.can_verify && (
          <div className="flex gap-2 pt-3 border-t">
            <Button
              type="primary"
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                router.push(`/enterprise/orders/${order.id}/verify`);
              }}
              className="flex-1"
            >
              立即验收
            </Button>
          </div>
        )}
      </div>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 头部 */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="px-4 py-4">
          <h1 className="text-xl font-bold text-gray-800 mb-3">订单管理</h1>

          <Tabs activeTab={activeTab} onChange={setActiveTab}>
            <TabPane key="all" title="全部" />
            <TabPane key="in_progress" title="进行中" />
            <TabPane key="submitted" title="待验收" />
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
                    onClick={() => router.push('/enterprise/demands')}
                  >
                    查看我的需求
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
