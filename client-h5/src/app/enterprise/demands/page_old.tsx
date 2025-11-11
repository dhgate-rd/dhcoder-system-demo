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

export default function EnterpriseDemandsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('published');
  const [demands, setDemands] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // 加载需求列表
  const loadDemands = async (status: string) => {
    setLoading(true);
    try {
      console.log('开始加载需求:', status);
      
      const response = await api.get('/demands', {
        params: { status, page: 1, limit: 20 },
      });
      
      console.log('API 响应:', response);
      
      if (response.code === 0 && response.data && response.data.items) {
        setDemands(response.data.items);
        console.log('设置需求数据:', response.data.items);
      } else {
        console.error('数据格式错误:', response);
        setDemands([]);
      }
    } catch (error: any) {
      console.error('加载需求失败:', error);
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
          
          if (response.code === 0) {
            Message.success('删除成功');
            loadDemands(activeTab);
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

  // 需求卡片
  const DemandCard = ({ demand }: { demand: any }) => (
    <Card
      className="mb-4 hover:shadow-lg transition-shadow cursor-pointer"
      bordered={true}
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
        <div className="bg-blue-50 rounded-lg p-3">
          <div className="flex justify-between items-center">
            <span className="text-gray-600 text-sm">薪酬待遇</span>
            <span className="text-blue-600 text-xl font-bold">
              ¥{demand.salary_amount || demand.budget || 0}
              <span className="text-sm font-normal text-gray-600">
                /{demand.salary_type === 'hourly' ? '小时' : demand.salary_type === 'daily' ? '天' : demand.salary_type === 'piece' ? '件' : '月'}
              </span>
            </span>
          </div>
        </div>

        {/* 详细信息 */}
        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex items-center">
            <IconUser className="mr-2" />
            <span>需求人数：{demand.num_workers || demand.worker_count || 0}人</span>
            {demand.response_count > 0 && (
              <span className="ml-4 text-blue-600">
                已有{demand.response_count}人响应
              </span>
            )}
          </div>
          
          <div className="flex items-center">
            <IconLocation className="mr-2" />
            <span className="flex-1 truncate">{demand.work_address || demand.address}</span>
          </div>
          
          <div className="flex items-center">
            <IconCalendar className="mr-2" />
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
          {demands.length === 0 ? (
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
