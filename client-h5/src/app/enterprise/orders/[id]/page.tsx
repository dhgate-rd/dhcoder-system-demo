'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  Button,
  Tag,
  Descriptions,
  Spin,
  Message,
  Image,
  Divider,
} from '@arco-design/web-react';
import {
  IconLeft,
  IconLocation,
  IconCalendar,
  IconUser,
  IconPhone,
} from '@arco-design/web-react/icon';
import api from '@/lib/api';
import StatusTag from '@/components/common/StatusTag';

interface OrderDetail {
  id: string;
  demand_id: string;
  demand_title: string;
  worker_name: string;
  worker_phone: string;
  enterprise_name: string;
  enterprise_contact: string;
  enterprise_phone: string;
  status: string;
  salary_amount: number;
  salary_type: string;
  payment_method: string;
  order_amount: number;
  service_fee: number;
  total_amount: number;
  work_address: string;
  start_date: string;
  end_date: string;
  work_time: string;
  description: string;
  requirements: string;
  work_start_time: string | null;
  work_end_time: string | null;
  actual_work_days: number | null;
  completion_remark: string | null;
  completion_attachments: string[] | null;
  created_at: string;
  confirmed_at: string | null;
  started_at: string | null;
  completed_at: string | null;
  is_submitted: boolean;
  can_verify: boolean;
}

export default function OrderDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { id } = params;
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);

  // 加载订单详情
  const loadOrderDetail = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/orders/${id}`);
      // API 直接返回数据对象
      console.log('订单详情响应:', response);
      setOrder(response);
    } catch (error) {
      console.error('加载订单详情失败:', error);
      Message.error('加载失败');
      router.push('/enterprise/orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrderDetail();
  }, [id]);

  if (loading || !order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Spin />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 头部 */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="flex items-center px-4 py-4">
          <Button
            type="text"
            icon={<IconLeft />}
            onClick={() => router.back()}
            className="mr-2"
          />
          <h1 className="text-lg font-semibold">订单详情</h1>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* 订单状态卡片 */}
        <Card>
          <div className="text-center py-4">
            <StatusTag status={order.status} type="order" className="text-lg" />
            {order.is_submitted && (
              <div className="mt-3 text-orange-600 text-sm">
                💡 工人已提交完成，请及时验收
              </div>
            )}
          </div>
        </Card>

        {/* 需求信息 */}
        <Card title="需求信息">
          <div className="space-y-3">
            <div>
              <div className="text-gray-500 text-sm mb-1">需求标题</div>
              <div className="text-gray-800 font-medium">{order.demand_title}</div>
            </div>
            <Divider />
            <div>
              <div className="text-gray-500 text-sm mb-1">工作内容</div>
              <div className="text-gray-800 whitespace-pre-line">{order.description}</div>
            </div>
            <Divider />
            <div>
              <div className="text-gray-500 text-sm mb-1">任职要求</div>
              <div className="text-gray-800 whitespace-pre-line">{order.requirements}</div>
            </div>
          </div>
        </Card>

        {/* 工人信息 */}
        <Card title="工人信息">
          <div className="space-y-3">
            <div className="flex items-center">
              <IconUser className="mr-2 text-blue-500" />
              <span className="text-gray-500 text-sm mr-4">姓名：</span>
              <span className="text-gray-800">{order.worker_name}</span>
            </div>
            <div className="flex items-center">
              <IconPhone className="mr-2 text-blue-500" />
              <span className="text-gray-500 text-sm mr-4">电话：</span>
              <a href={`tel:${order.worker_phone}`} className="text-blue-600">
                {order.worker_phone}
              </a>
            </div>
          </div>
        </Card>

        {/* 工作信息 */}
        <Card title="工作信息">
          <div className="space-y-3">
            <div className="flex items-center">
              <IconLocation className="mr-2 text-blue-500" />
              <span className="text-gray-500 text-sm mr-4">地点：</span>
              <span className="text-gray-800 flex-1">{order.work_address}</span>
            </div>
            <div className="flex items-center">
              <IconCalendar className="mr-2 text-blue-500" />
              <span className="text-gray-500 text-sm mr-4">日期：</span>
              <span className="text-gray-800">
                {order.start_date} 至 {order.end_date}
              </span>
            </div>
            <div className="flex items-center">
              <span className="text-gray-500 text-sm mr-4 ml-6">时间：</span>
              <span className="text-gray-800">{order.work_time}</span>
            </div>
          </div>
        </Card>

        {/* 薪酬信息 */}
        <Card title="薪酬信息">
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">单价</span>
              <span className="text-gray-800 font-medium">
                ¥{order.salary_amount}/
                {order.salary_type === 'hourly' ? '小时' : 
                 order.salary_type === 'daily' ? '天' : '月'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">订单金额</span>
              <span className="text-gray-800 font-medium">¥{order.order_amount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">平台服务费</span>
              <span className="text-gray-800 font-medium">¥{order.service_fee}</span>
            </div>
            <Divider />
            <div className="flex justify-between items-center">
              <span className="text-gray-800 font-semibold">总金额</span>
              <span className="text-blue-600 text-xl font-bold">
                ¥{order.total_amount}
              </span>
            </div>
          </div>
        </Card>

        {/* 完成情况（如果已提交） */}
        {order.is_submitted && order.completion_remark && (
          <Card title="完成情况">
            <div className="space-y-3">
              {order.actual_work_days && (
                <div className="flex justify-between">
                  <span className="text-gray-600">实际工作天数</span>
                  <span className="text-gray-800 font-medium">
                    {order.actual_work_days} 天
                  </span>
                </div>
              )}
              <Divider />
              <div>
                <div className="text-gray-500 text-sm mb-2">工作说明</div>
                <div className="text-gray-800 whitespace-pre-line">
                  {order.completion_remark}
                </div>
              </div>
              {order.completion_attachments && order.completion_attachments.length > 0 && (
                <>
                  <Divider />
                  <div>
                    <div className="text-gray-500 text-sm mb-2">工作照片</div>
                    <Image.PreviewGroup>
                      <div className="grid grid-cols-3 gap-2">
                        {order.completion_attachments.map((url, index) => (
                          <Image
                            key={index}
                            src={url}
                            alt={`完成照片${index + 1}`}
                            className="rounded-lg"
                          />
                        ))}
                      </div>
                    </Image.PreviewGroup>
                  </div>
                </>
              )}
            </div>
          </Card>
        )}

        {/* 时间信息 */}
        <Card title="时间信息">
          <Descriptions
            column={1}
            data={[
              {
                label: '创建时间',
                value: new Date(order.created_at).toLocaleString('zh-CN'),
              },
              order.confirmed_at && {
                label: '确认时间',
                value: new Date(order.confirmed_at).toLocaleString('zh-CN'),
              },
              order.started_at && {
                label: '开始时间',
                value: new Date(order.started_at).toLocaleString('zh-CN'),
              },
              order.completed_at && {
                label: '完成时间',
                value: new Date(order.completed_at).toLocaleString('zh-CN'),
              },
            ].filter(Boolean)}
          />
        </Card>

        {/* 操作按钮 */}
        {order.can_verify && (
          <div className="sticky bottom-0 left-0 right-0 bg-white shadow-lg p-4">
            <Button
              type="primary"
              long
              size="large"
              onClick={() => router.push(`/enterprise/orders/${id}/verify`)}
            >
              立即验收
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
