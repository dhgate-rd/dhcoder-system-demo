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
  Modal,
} from '@arco-design/web-react';
import {
  IconPlus,
  IconLocation,
  IconUser,
  IconCalendar,
  IconDelete,
  IconEdit,
} from '@arco-design/web-react/icon';
import api from '@/lib/api';

const TabPane = Tabs.TabPane;

// 需求接口类型定义
interface Demand {
  id: number;
  enterprise_id: number;
  enterprise_name: string;
  title: string;
  description: string;
  category: string;
  urgency: 'low' | 'medium' | 'high';
  is_hot: boolean;
  work_address: string;
  lat: number;
  lon: number;
  num_workers: number;
  salary_amount: number;
  salary_type: 'hourly' | 'daily' | 'monthly' | 'piece';
  start_date: string;
  end_date: string;
  status: number;
  response_count: number;
  created_at: string;
  updated_at: string;
  contact_name: string;
  contact_phone: string;
  distance?: string;
}

export default function EnterpriseDemandsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('published');
  const [demands, setDemands] = useState<Demand[]>([]);
  const [loading, setLoading] = useState(false);

  // 加载需求列表
  const loadDemands = async (status: string) => {
    setLoading(true);
    try {
      console.log('=== 开始加载需求 ===');
      console.log('状态:', status);
      
      const response = await api.get('/demands', {
        params: { status, page: 1, limit: 20 },
      });
      
      console.log('=== API 原始响应 ===');
      console.log('response:', response);
      console.log('response 类型:', typeof response);
      console.log('response.code:', response?.code);
      console.log('response.data:', response?.data);
      
      // 处理不同的响应格式
      let items: Demand[] = [];
      
      if (response?.code === 0 && response?.data?.items) {
        // 标准格式: { code: 0, data: { items: [...] } }
        items = response.data.items;
        console.log('使用标准格式，items 数量:', items.length);
      } else if (Array.isArray(response?.data?.items)) {
        // 数据在 data.items 中
        items = response.data.items;
        console.log('data.items 格式，items 数量:', items.length);
      } else if (Array.isArray(response?.data)) {
        // 数据直接在 data 中
        items = response.data;
        console.log('data 数组格式，items 数量:', items.length);
      } else if (Array.isArray(response)) {
        // 响应本身就是数组
        items = response;
        console.log('直接数组格式，items 数量:', items.length);
      } else {
        console.error('未知的响应格式:', response);
        Message.error('数据格式错误');
      }
      
      setDemands(items);
      console.log('=== 设置需求数据完成 ===');
      console.log('需求列表:', items);
    } catch (error: any) {
      console.error('=== 加载需求失败 ===');
      console.error('错误对象:', error);
      console.error('错误响应:', error.response);
      console.error('错误数据:', error.response?.data);
      Message.error(error.response?.data?.message || '加载失败');
      setDemands([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDemands(activeTab);
  }, [activeTab]);

  // 删除需求
  const handleDelete = (id: number) => {
    Modal.confirm({
      title: '确认删除',
      content: '删除后不可恢复，确认删除该需求吗？',
      onOk: async () => {
        try {
          const response = await api.delete(`/demands/${id}`);
          console.log('删除响应:', response);
          
          // 处理不同的响应格式
          if (response?.code === 0 || response?.message === '需求删除成功') {
            Message.success('删除成功');
            loadDemands(activeTab);
          } else if (!response?.code && !response?.message) {
            // 没有错误也认为成功
            Message.success('删除成功');
            loadDemands(activeTab);
          } else {
            Message.error(response?.message || '删除失败');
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

  // 薪酬类型文本
  const getSalaryTypeText = (type: string) => {
    const typeMap: Record<string, string> = {
      hourly: '小时',
      daily: '天',
      monthly: '月',
      piece: '件',
    };
    return typeMap[type] || '月';
  };

  // 需求卡片
  const DemandCard = ({ demand }: { demand: Demand }) => (
    <Card
      className="mb-4 hover:shadow-lg transition-shadow cursor-pointer"
      bordered
      onClick={() => router.push(`/enterprise/demands/${demand.id}`)}
    >
      <div className="space-y-3">
        {/* 标题和标签 */}
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              {demand.title}
            </h3>
            <div className="flex flex-wrap gap-2">
              {getStatusTag(demand.status)}
              {getUrgencyTag(demand.urgency)}
              <Tag>{demand.category}</Tag>
            </div>
          </div>
        </div>

        {/* 薪酬信息 */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex justify-between items-center">
            <span className="text-gray-600 text-sm">薪酬待遇</span>
            <span className="text-blue-600 text-xl font-bold">
              ¥{demand.salary_amount}
              <span className="text-sm font-normal text-gray-600">
                /{getSalaryTypeText(demand.salary_type)}
              </span>
            </span>
          </div>
        </div>

        {/* 详细信息 */}
        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex items-center">
            <IconUser className="mr-2 text-blue-500" />
            <span>需求人数：{demand.num_workers}人</span>
            {demand.response_count > 0 && (
              <span className="ml-4 text-blue-600 font-medium">
                已有{demand.response_count}人响应
              </span>
            )}
          </div>
          
          <div className="flex items-center">
            <IconLocation className="mr-2 text-blue-500" />
            <span className="flex-1 truncate">{demand.work_address}</span>
          </div>
          
          <div className="flex items-center">
            <IconCalendar className="mr-2 text-blue-500" />
            <span>
              {demand.start_date} 至 {demand.end_date}
            </span>
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex gap-2 pt-3 border-t">
          <Button
            type="outline"
            size="small"
            icon={<IconEdit />}
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/enterprise/demands/${demand.id}/edit`);
            }}
          >
            编辑
          </Button>
          
          <Button
            type="outline"
            status="danger"
            size="small"
            icon={<IconDelete />}
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(demand.id);
            }}
          >
            删除
          </Button>
          
          {demand.response_count > 0 && (
            <Button
              type="primary"
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                router.push(`/enterprise/demands/${demand.id}/responses`);
              }}
              className="ml-auto"
            >
              查看响应 ({demand.response_count})
            </Button>
          )}
        </div>
      </div>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 头部 */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="px-4 py-4">
          <div className="flex justify-between items-center mb-3">
            <h1 className="text-xl font-bold text-gray-800">我的需求</h1>
            <Button
              type="primary"
              icon={<IconPlus />}
              onClick={() => router.push('/enterprise/demands/create')}
            >
              发布需求
            </Button>
          </div>

          <Tabs activeTab={activeTab} onChange={setActiveTab}>
            <TabPane key="published" title="已发布" />
            <TabPane key="in_progress" title="进行中" />
            <TabPane key="completed" title="已完成" />
            <TabPane key="draft" title="草稿" />
          </Tabs>
        </div>
      </div>

      {/* 内容区域 */}
      <div className="p-4">
        <Spin loading={loading} style={{ display: 'block' }}>
          {demands.length === 0 && !loading ? (
            <Empty
              description={
                <div className="text-center">
                  <p className="text-gray-500 mb-4">暂无需求</p>
                  <Button
                    type="primary"
                    icon={<IconPlus />}
                    onClick={() => router.push('/enterprise/demands/create')}
                  >
                    发布第一个需求
                  </Button>
                </div>
              }
            />
          ) : (
            <div className="space-y-4">
              {demands.map((demand) => (
                <DemandCard key={demand.id} demand={demand} />
              ))}
            </div>
          )}
        </Spin>
      </div>
    </div>
  );
}
