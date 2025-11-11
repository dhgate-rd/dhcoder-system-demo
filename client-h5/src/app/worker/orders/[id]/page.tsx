'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  Card,
  Button,
  Descriptions,
  Message,
  Modal,
  Spin,
  Steps,
  Divider,
} from '@arco-design/web-react';
import {
  IconPhone,
  IconLocation,
  IconCalendar,
  IconUser,
} from '@arco-design/web-react/icon';
import { get } from '@/lib/api';
import PageHeader from '@/components/common/PageHeader';
import StatusTag from '@/components/common/StatusTag';

const Step = Steps.Step;

interface Order {
  id: string;
  demand_id: string;
  demand_title: string;
  enterprise_name: string;
  enterprise_contact: string;
  enterprise_phone: string;
  status: string;
  salary_amount: number;
  salary_type: string;
  payment_method: string;
  work_address: string;
  work_location: any;
  start_date: string;
  end_date: string;
  work_time: string;
  description: string;
  requirements: string;
  created_at: string;
  confirmed_at?: string;
  started_at?: string;
  completed_at?: string;
  can_submit: boolean;
  can_cancel: boolean;
}

export default function WorkerOrderDetailPage() {
  const router = useRouter();
  const params = useParams();
  const orderId = params.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  // 加载订单详情
  const loadOrder = async () => {
    try {
      const response = await get(`/orders/${orderId}`);
      setOrder(response.data);
    } catch (error: any) {
      console.error('加载订单失败', error);
      Message.error(error.response?.data?.message || '加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
  }, [orderId]);

  // 确认订单
  const handleConfirm = () => {
    Modal.confirm({
      title: '确认接受',
      content: '确认接受该订单吗？接受后请按时完成工作',
      onOk: async () => {
        try {
          // 这里可以调用确认接受的API
          Message.info('订单确认功能开发中');
          loadOrder();
        } catch (error: any) {
          Message.error(error.response?.data?.message || '操作失败');
        }
      },
    });
  };

  // 取消订单
  const handleCancel = () => {
    Modal.confirm({
      title: '确认取消',
      content: '取消订单可能影响您的信用评分，确认取消吗？',
      onOk: async () => {
        try {
          // 这里可以调用取消订单的API
          Message.info('订单取消功能开发中');
          loadOrder();
        } catch (error: any) {
          Message.error(error.response?.data?.message || '操作失败');
        }
      },
    });
  };

  // 提交完成
  const handleSubmit = () => {
    router.push(`/worker/orders/${orderId}/submit`);
  };

  // 拨打电话
  const callEnterprise = () => {
    if (order?.enterprise_phone) {
      window.location.href = `tel:${order.enterprise_phone}`;
    }
  };

  // 获取当前步骤
  const getCurrentStep = (status: string) => {
    const stepMap: Record<string, number> = {
      pending: 0,
      confirmed: 1,
      in_progress: 2,
      submitted: 3,
      completed: 4,
    };
    return stepMap[status] || 0;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spin size={40} />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 mb-4">订单不存在</p>
          <Button onClick={() => router.push('/worker/orders')}>
            返回列表
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <PageHeader title="订单详情" />

      <div className="p-4 space-y-4">
        {/* 订单状态卡片 */}
        <Card>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800">订单状态</h3>
              <StatusTag status={order.status} type="order" />
            </div>

            <Steps current={getCurrentStep(order.status)} size="small">
              <Step title="待确认" />
              <Step title="已确认" />
              <Step title="进行中" />
              <Step title="待验收" />
              <Step title="已完成" />
            </Steps>

            {order.status === 'pending' && (
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 text-sm text-gray-700">
                ⏰ 请在24小时内确认订单，否则将自动取消
              </div>
            )}

            {order.status === 'in_progress' && order.can_submit && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-gray-700">
                💪 工作完成后请及时提交，等待企业验收
              </div>
            )}
          </div>
        </Card>

        {/* 工作信息卡片 */}
        <Card title="工作信息">
          <div className="mb-4">
            <h3 className="text-xl font-bold text-gray-800">
              {order.demand_title}
            </h3>
          </div>

          {/* 薪酬信息 */}
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-4 text-white mb-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm opacity-90">薪酬待遇</p>
                <p className="text-3xl font-bold">
                  ¥{order.salary_amount}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm opacity-90">计薪方式</p>
                <p className="text-lg font-semibold">
                  {order.salary_type === 'hourly' && '按小时'}
                  {order.salary_type === 'daily' && '按天'}
                  {order.salary_type === 'piece' && '按件'}
                  {order.salary_type === 'monthly' && '按月'}
                </p>
              </div>
            </div>
          </div>

          <Descriptions
            column={1}
            data={[
              {
                label: '工作地址',
                value: (
                  <div className="flex items-start">
                    <IconLocation className="mr-2 mt-1 text-green-500" />
                    <span>{order.work_address}</span>
                  </div>
                ),
              },
              {
                label: '工作时间',
                value: (
                  <div>
                    <div className="flex items-center mb-1">
                      <IconCalendar className="mr-2 text-green-500" />
                      <span>{order.start_date} 至 {order.end_date}</span>
                    </div>
                    <div className="text-sm text-gray-600">
                      每日工时：{order.work_time}
                    </div>
                  </div>
                ),
              },
              {
                label: '支付方式',
                value:
                  order.payment_method === 'prepay'
                    ? '预付款'
                    : order.payment_method === 'after'
                    ? '完工后付款'
                    : '定期付款',
              },
            ]}
          />

          <Divider />

          <div className="space-y-3">
            <div>
              <h4 className="font-semibold text-gray-800 mb-2">工作内容：</h4>
              <p className="text-gray-600 whitespace-pre-line">
                {order.description}
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-gray-800 mb-2">岗位要求：</h4>
              <p className="text-gray-600 whitespace-pre-line">
                {order.requirements}
              </p>
            </div>
          </div>
        </Card>

        {/* 企业信息卡片 */}
        <Card title="企业信息">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <IconUser className="mr-2 text-green-500" />
                <div>
                  <p className="font-semibold">{order.enterprise_name}</p>
                  <p className="text-sm text-gray-600">
                    联系人：{order.enterprise_contact}
                  </p>
                </div>
              </div>
              <Button
                type="outline"
                size="small"
                icon={<IconPhone />}
                onClick={callEnterprise}
              >
                联系企业
              </Button>
            </div>
          </div>
        </Card>

        {/* 订单信息 */}
        <Card>
          <div className="text-sm text-gray-600 space-y-1">
            <p>订单编号：{order.id}</p>
            <p>创建时间：{order.created_at}</p>
            {order.confirmed_at && <p>确认时间：{order.confirmed_at}</p>}
            {order.started_at && <p>开始时间：{order.started_at}</p>}
            {order.completed_at && <p>完成时间：{order.completed_at}</p>}
          </div>
        </Card>
      </div>

      {/* 底部操作栏 */}
      {(order.status === 'pending' ||
        (order.status === 'in_progress' && order.can_submit) ||
        order.can_cancel) && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4">
          <div className="flex gap-3">
            {order.can_cancel && (
              <Button
                type="outline"
                size="large"
                onClick={handleCancel}
              >
                取消订单
              </Button>
            )}

            {order.status === 'pending' && (
              <Button
                type="primary"
                size="large"
                onClick={handleConfirm}
                className="flex-1"
              >
                确认接受
              </Button>
            )}

            {order.status === 'in_progress' && order.can_submit && (
              <Button
                type="primary"
                size="large"
                onClick={handleSubmit}
                className="flex-1"
              >
                提交完成
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
