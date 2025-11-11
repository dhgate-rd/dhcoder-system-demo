'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Card,
  Button,
  Tag,
  Spin,
  Message,
  Modal,
  Descriptions,
  Empty,
} from '@arco-design/web-react';
import {
  IconArrowLeft,
  IconEdit,
  IconDelete,
  IconLocation,
  IconUser,
  IconCalendar,
  IconPhone,
  IconClockCircle,
} from '@arco-design/web-react/icon';
import api from '@/lib/api';

interface DemandDetail {
  id: number;
  title: string;
  category: string;
  description: string;
  requirements: string;
  num_workers: number;
  work_address: string;
  start_date: string;
  end_date: string;
  work_time: string;
  salary_type: string;
  salary_amount: number;
  salary_unit: string;
  payment_method: string;
  contact_name: string;
  contact_phone: string;
  urgency: string;
  status: number;
  response_count: number;
  created_at: string;
  updated_at: string;
}

export default function DemandDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [demand, setDemand] = useState<DemandDetail | null>(null);
  const [loading, setLoading] = useState(true);

  // 加载需求详情
  const loadDemandDetail = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/demands/${params.id}`);
      console.log('需求详情响应:', response);
      
      if (response.code === 0 && response.data) {
        setDemand(response.data);
      } else {
        Message.error(response.message || '加载失败');
        router.back();
      }
    } catch (error: any) {
      console.error('加载需求详情失败:', error);
      Message.error(error.response?.data?.message || '加载失败');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (params.id) {
      loadDemandDetail();
    }
  }, [params.id]);

  // 删除需求
  const handleDelete = () => {
    Modal.confirm({
      title: '确认删除',
      content: '删除后不可恢复，确认删除该需求吗？',
      onOk: async () => {
        try {
          const response = await api.delete(`/demands/${params.id}`);
          
          if (response.code === 0) {
            Message.success('删除成功');
            router.push('/enterprise/demands');
          } else {
            Message.error(response.message || '删除失败');
          }
        } catch (error: any) {
          console.error('删除失败:', error);
          Message.error(error.response?.data?.message || '删除失败');
        }
      },
    });
  };

  // 状态标签
  const getStatusTag = (status: number) => {
    const statusMap: Record<number, { text: string; color: any }> = {
      0: { text: '草稿', color: 'gray' },
      1: { text: '已发布', color: 'blue' },
      2: { text: '有响应', color: 'cyan' },
      3: { text: '已确认', color: 'orange' },
      4: { text: '进行中', color: 'orange' },
      5: { text: '已完成', color: 'green' },
      6: { text: '已支付', color: 'green' },
      7: { text: '已取消', color: 'red' },
    };
    const config = statusMap[status] || { text: '未知', color: 'gray' };
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  // 紧急程度标签
  const getUrgencyTag = (urgency: string) => {
    if (!urgency) return null;
    const urgencyMap: Record<string, { text: string; color: any }> = {
      low: { text: '不紧急', color: 'green' },
      medium: { text: '一般', color: 'orange' },
      high: { text: '紧急', color: 'red' },
    };
    const config = urgencyMap[urgency];
    return config ? <Tag color={config.color}>{config.text}</Tag> : null;
  };

  // 类别映射
  const getCategoryText = (category: string) => {
    const categoryMap: Record<string, string> = {
      construction: '建筑施工',
      logistics: '物流搬运',
      manufacturing: '生产制造',
      service: '服务保洁',
      installation: '安装维修',
      decoration: '装修装饰',
      agriculture: '农业生产',
      other: '其他',
    };
    return categoryMap[category] || category;
  };

  // 支付方式映射
  const getPaymentMethodText = (method: string) => {
    const methodMap: Record<string, string> = {
      prepay: '预付（先付款后工作）',
      after: '完工付（完工后付款）',
      periodic: '定期付（按周期付款）',
    };
    return methodMap[method] || method;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Spin size={40} />
      </div>
    );
  }

  if (!demand) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Empty description="需求不存在" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-6">
      {/* 头部 */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
            <Button
              type="text"
              icon={<IconArrowLeft />}
              onClick={() => router.back()}
            >
              返回
            </Button>
            <div className="flex gap-2">
              <Button
                type="outline"
                icon={<IconEdit />}
                onClick={() => router.push(`/enterprise/demands/${demand.id}/edit`)}
              >
                编辑
              </Button>
              <Button
                type="outline"
                status="danger"
                icon={<IconDelete />}
                onClick={handleDelete}
              >
                删除
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* 内容区域 */}
      <div className="p-4 space-y-4">
        {/* 基本信息卡片 */}
        <Card>
          <div className="space-y-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-800 mb-3">
                {demand.title}
              </h1>
              <div className="flex flex-wrap gap-2">
                {getStatusTag(demand.status)}
                {getUrgencyTag(demand.urgency)}
                <Tag>{getCategoryText(demand.category)}</Tag>
              </div>
            </div>

            {/* 薪酬信息 */}
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-4">
              <div className="text-center">
                <div className="text-gray-600 text-sm mb-2">薪酬待遇</div>
                <div className="text-blue-600 text-3xl font-bold">
                  ¥{demand.salary_amount}
                  <span className="text-lg font-normal text-gray-600 ml-2">
                    /{demand.salary_type === 'hourly' ? '小时' : 
                       demand.salary_type === 'daily' ? '天' : 
                       demand.salary_type === 'piece' ? '件' : '月'}
                  </span>
                </div>
                <div className="text-gray-600 text-sm mt-2">
                  支付方式：{getPaymentMethodText(demand.payment_method)}
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* 工作详情 */}
        <Card title="工作详情">
          <Descriptions
            column={1}
            data={[
              {
                label: (
                  <span className="flex items-center">
                    <IconUser className="mr-2" />
                    需求人数
                  </span>
                ),
                value: `${demand.num_workers}人`,
              },
              {
                label: (
                  <span className="flex items-center">
                    <IconLocation className="mr-2" />
                    工作地址
                  </span>
                ),
                value: demand.work_address,
              },
              {
                label: (
                  <span className="flex items-center">
                    <IconCalendar className="mr-2" />
                    工作日期
                  </span>
                ),
                value: `${demand.start_date} 至 ${demand.end_date}`,
              },
              {
                label: (
                  <span className="flex items-center">
                    <IconClockCircle className="mr-2" />
                    工作时间
                  </span>
                ),
                value: demand.work_time,
              },
            ]}
            style={{ marginBottom: 0 }}
          />
        </Card>

        {/* 工作内容 */}
        <Card title="工作内容">
          <div className="text-gray-700 whitespace-pre-wrap">
            {demand.description}
          </div>
        </Card>

        {/* 岗位要求 */}
        <Card title="岗位要求">
          <div className="text-gray-700 whitespace-pre-wrap">
            {demand.requirements}
          </div>
        </Card>

        {/* 联系方式 */}
        <Card title="联系方式">
          <Descriptions
            column={1}
            data={[
              {
                label: (
                  <span className="flex items-center">
                    <IconUser className="mr-2" />
                    联系人
                  </span>
                ),
                value: demand.contact_name,
              },
              {
                label: (
                  <span className="flex items-center">
                    <IconPhone className="mr-2" />
                    联系电话
                  </span>
                ),
                value: (
                  <a
                    href={`tel:${demand.contact_phone}`}
                    className="text-blue-600"
                  >
                    {demand.contact_phone}
                  </a>
                ),
              },
            ]}
            style={{ marginBottom: 0 }}
          />
        </Card>

        {/* 响应统计 */}
        {demand.response_count > 0 && (
          <Card>
            <div className="text-center py-4">
              <div className="text-gray-600 mb-2">已有工人响应</div>
              <div className="text-blue-600 text-3xl font-bold mb-4">
                {demand.response_count}人
              </div>
              <Button
                type="primary"
                size="large"
                onClick={() => router.push(`/enterprise/demands/${demand.id}/responses`)}
              >
                查看响应详情
              </Button>
            </div>
          </Card>
        )}

        {/* 发布时间 */}
        <div className="text-center text-gray-500 text-sm">
          发布时间：{new Date(demand.created_at).toLocaleString('zh-CN')}
          {demand.updated_at && (
            <>
              <br />
              更新时间：{new Date(demand.updated_at).toLocaleString('zh-CN')}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
