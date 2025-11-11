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
  Input,
  Select,
  Drawer,
} from '@arco-design/web-react';
import {
  IconSearch,
  IconFilter,
  IconLocation,
  IconCalendar,
  IconUser,
} from '@arco-design/web-react/icon';
import { get } from '@/lib/api';
import type { Demand } from '@/types/demand';

const Option = Select.Option;

interface SearchFilters {
  keyword: string;
  category: string;
  salary_min: number;
  salary_max: number;
  urgency: string;
  sort: string;
}

export default function WorkerDemandsPage() {
  const router = useRouter();
  const [demands, setDemands] = useState<Demand[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterVisible, setFilterVisible] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>({
    keyword: '',
    category: '',
    salary_min: 0,
    salary_max: 0,
    urgency: '',
    sort: 'latest',
  });

  // 加载需求列表
  const loadDemands = async () => {
    setLoading(true);
    try {
      const response = await get('/demands', {
        params: {
          page: 1,
          limit: 20,
          category: filters.category || undefined,
          keyword: filters.keyword || undefined,
        },
      });
      setDemands(response.data?.items || []);
    } catch (error: any) {
      Message.error(error.response?.data?.message || '加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDemands();
  }, []);

  // 搜索
  const handleSearch = () => {
    loadDemands();
    setFilterVisible(false);
  };

  // 重置筛选
  const handleReset = () => {
    setFilters({
      keyword: '',
      category: '',
      salary_min: 0,
      salary_max: 0,
      urgency: '',
      sort: 'latest',
    });
  };

  // 紧急程度标签
  const getUrgencyTag = (urgency: string) => {
    const urgencyMap = {
      low: { text: '不紧急', color: 'green' },
      medium: { text: '一般', color: 'orange' },
      high: { text: '紧急', color: 'red' },
    };
    const config = urgencyMap[urgency as keyof typeof urgencyMap];
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  // 需求卡片
  const DemandCard = ({ demand }: { demand: Demand }) => (
    <Card
      className="mb-4 hover:shadow-lg transition-shadow cursor-pointer"
      bordered
      onClick={() => router.push(`/worker/demands/${demand.id}`)}
    >
      <div className="space-y-3">
        {/* 标题和标签 */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            {getUrgencyTag(demand.urgency)}
            <Tag>{demand.category}</Tag>
            {demand.is_hot && <Tag color="red">热门</Tag>}
            {demand.response_count > 10 && <Tag color="orange">竞争激烈</Tag>}
          </div>
          <h3 className="text-lg font-semibold text-gray-800 line-clamp-2">
            {demand.title}
          </h3>
        </div>

        {/* 薪酬信息 */}
        <div className="bg-gradient-to-r from-green-400 to-emerald-500 rounded-lg p-4 text-white">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm opacity-90">薪酬待遇</p>
              <p className="text-3xl font-bold mt-1">
                ¥{demand.salary_amount}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm opacity-90">
                {demand.salary_type === 'hourly' && '元/小时'}
                {demand.salary_type === 'daily' && '元/天'}
                {demand.salary_type === 'piece' && '元/件'}
                {demand.salary_type === 'monthly' && '元/月'}
              </p>
              <p className="text-lg font-semibold mt-1">
                {demand.payment_method === 'prepay' && '预付款'}
                {demand.payment_method === 'after' && '完工付'}
                {demand.payment_method === 'periodic' && '定期付'}
              </p>
            </div>
          </div>
        </div>

        {/* 工作信息 */}
        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex items-center">
            <IconUser className="mr-2 text-green-500" />
            <span>需求人数：{demand.num_workers}人</span>
            {demand.response_count > 0 && (
              <span className="ml-4 text-orange-600">
                {demand.response_count}人已响应
              </span>
            )}
          </div>
          
          <div className="flex items-center">
            <IconLocation className="mr-2 text-green-500" />
            <span className="flex-1 truncate">{demand.work_address}</span>
          </div>
          
          <div className="flex items-center">
            <IconCalendar className="mr-2 text-green-500" />
            <span>{demand.start_date} 至 {demand.end_date}</span>
          </div>
        </div>

        {/* 工作内容预览 */}
        <div className="text-sm text-gray-600 line-clamp-2">
          {demand.description}
        </div>

        {/* 操作按钮 */}
        <div className="flex gap-2 pt-3 border-t">
          <Button
            type="primary"
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/worker/demands/${demand.id}/response`);
            }}
            className="flex-1"
          >
            立即响应
          </Button>
          <Button
            type="outline"
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/worker/demands/${demand.id}`);
            }}
          >
            查看详情
          </Button>
        </div>
      </div>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* 头部搜索栏 */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="p-4">
          <div className="flex gap-2">
            <Input
              prefix={<IconSearch />}
              placeholder="搜索工作机会"
              value={filters.keyword}
              onChange={(value) => setFilters({ ...filters, keyword: value })}
              onPressEnter={handleSearch}
              size="large"
              allowClear
            />
            <Button
              type="outline"
              icon={<IconFilter />}
              size="large"
              onClick={() => setFilterVisible(true)}
            >
              筛选
            </Button>
          </div>

          {/* 快捷筛选 */}
          <div className="flex gap-2 mt-3 overflow-x-auto">
            <Button
              size="small"
              type={filters.urgency === 'high' ? 'primary' : 'outline'}
              onClick={() => {
                setFilters({ ...filters, urgency: filters.urgency === 'high' ? '' : 'high' });
                setTimeout(handleSearch, 100);
              }}
            >
              紧急招工
            </Button>
            <Button
              size="small"
              type={filters.sort === 'salary_desc' ? 'primary' : 'outline'}
              onClick={() => {
                setFilters({ ...filters, sort: 'salary_desc' });
                setTimeout(handleSearch, 100);
              }}
            >
              高薪优先
            </Button>
            <Button
              size="small"
              type={filters.sort === 'latest' ? 'primary' : 'outline'}
              onClick={() => {
                setFilters({ ...filters, sort: 'latest' });
                setTimeout(handleSearch, 100);
              }}
            >
              最新发布
            </Button>
          </div>
        </div>
      </div>

      {/* 内容区域 */}
      <div className="p-4">
        <Spin loading={loading} style={{ display: 'block' }}>
          {demands.length === 0 ? (
            <Empty
              description={
                <div className="text-center">
                  <p className="text-gray-500 mb-2">暂无合适的工作机会</p>
                  <p className="text-sm text-gray-400">调整筛选条件试试</p>
                </div>
              }
            />
          ) : (
            <div>
              <div className="text-sm text-gray-600 mb-3">
                找到 <span className="font-semibold text-green-600">{demands.length}</span> 个工作机会
              </div>
              <div className="space-y-4">
                {demands.map((demand) => (
                  <DemandCard key={demand.id} demand={demand} />
                ))}
              </div>
            </div>
          )}
        </Spin>
      </div>

      {/* 筛选抽屉 */}
      <Drawer
        width="80%"
        title="筛选条件"
        visible={filterVisible}
        onOk={handleSearch}
        onCancel={() => setFilterVisible(false)}
        footer={
          <div className="flex gap-2">
            <Button onClick={handleReset} className="flex-1">
              重置
            </Button>
            <Button type="primary" onClick={handleSearch} className="flex-1">
              确定
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              工作类别
            </label>
            <Select
              placeholder="请选择类别"
              value={filters.category}
              onChange={(value) => setFilters({ ...filters, category: value })}
              style={{ width: '100%' }}
              allowClear
            >
              <Option value="construction">建筑施工</Option>
              <Option value="logistics">物流搬运</Option>
              <Option value="manufacturing">生产制造</Option>
              <Option value="service">服务保洁</Option>
              <Option value="installation">安装维修</Option>
              <Option value="decoration">装修装饰</Option>
              <Option value="agriculture">农业生产</Option>
              <Option value="other">其他</Option>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              薪酬范围（元）
            </label>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                placeholder="最低"
                value={filters.salary_min || ''}
                onChange={(value) => setFilters({ ...filters, salary_min: Number(value) })}
              />
              <span>-</span>
              <Input
                type="number"
                placeholder="最高"
                value={filters.salary_max || ''}
                onChange={(value) => setFilters({ ...filters, salary_max: Number(value) })}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              紧急程度
            </label>
            <Select
              placeholder="请选择"
              value={filters.urgency}
              onChange={(value) => setFilters({ ...filters, urgency: value })}
              style={{ width: '100%' }}
              allowClear
            >
              <Option value="high">紧急</Option>
              <Option value="medium">一般</Option>
              <Option value="low">不紧急</Option>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              排序方式
            </label>
            <Select
              value={filters.sort}
              onChange={(value) => setFilters({ ...filters, sort: value })}
              style={{ width: '100%' }}
            >
              <Option value="latest">最新发布</Option>
              <Option value="salary_desc">薪酬从高到低</Option>
              <Option value="salary_asc">薪酬从低到高</Option>
              <Option value="response_count">响应人数最少</Option>
            </Select>
          </div>
        </div>
      </Drawer>
    </div>
  );
}
