'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  Card,
  Button,
  Tag,
  Descriptions,
  Message,
  Spin,
  Divider,
  Avatar,
} from '@arco-design/web-react';
import {
  IconLeft,
  IconPhone,
  IconLocation,
  IconCalendar,
  IconUser,
  IconStar,
} from '@arco-design/web-react/icon';
import { get } from '@/lib/api';
import type { Demand } from '@/types/demand';

export default function WorkerDemandDetailPage() {
  const router = useRouter();
  const params = useParams();
  const demandId = params.id as string;

  const [demand, setDemand] = useState<Demand | null>(null);
  const [loading, setLoading] = useState(true);

  // 加载需求详情
  const loadDemand = async () => {
    try {
      const response = await get(`/demands/${demandId}`);
      setDemand(response.data);
    } catch (error: any) {
      Message.error(error.response?.data?.message || '加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDemand();
  }, [demandId]);

  // 响应需求
  const handleResponse = () => {
    router.push(`/worker/demands/${demandId}/response`);
  };

  // 联系企业
  const contactEnterprise = () => {
    if (demand?.contact_phone) {
      window.location.href = `tel:${demand.contact_phone}`;
    }
  };

  // 导航到地图
  const navigateToLocation = () => {
    // TODO: 集成高德地图导航
    Message.info('导航功能开发中');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spin size={40} />
      </div>
    );
  }

  if (!demand) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 mb-4">需求不存在或已关闭</p>
          <Button onClick={() => router.push('/worker/demands')}>
            返回列表
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* 头部 */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="px-4 py-4 flex items-center">
          <Button
            type="text"
            icon={<IconLeft />}
            onClick={() => router.back()}
          />
          <h1 className="text-lg font-semibold ml-2">需求详情</h1>
        </div>
      </div>

      {/* 内容区域 */}
      <div className="p-4 space-y-4">
        {/* 基本信息卡片 */}
        <Card>
          <div className="space-y-4">
            {/* 标签 */}
            <div className="flex items-center gap-2">
              <Tag color={demand.urgency === 'high' ? 'red' : demand.urgency === 'medium' ? 'orange' : 'green'}>
                {demand.urgency === 'high' ? '紧急' : demand.urgency === 'medium' ? '一般' : '不紧急'}
              </Tag>
              <Tag>{demand.category}</Tag>
              {demand.is_hot && <Tag color="red">热门</Tag>}
            </div>

            {/* 标题 */}
            <h2 className="text-2xl font-bold text-gray-800">
              {demand.title}
            </h2>

            {/* 薪酬信息 */}
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-5 text-white">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm opacity-90 mb-1">薪酬待遇</p>
                  <p className="text-4xl font-bold">
                    ¥{demand.salary_amount}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm opacity-90 mb-1">计薪方式</p>
                  <p className="text-xl font-semibold">
                    {demand.salary_type === 'hourly' && '按小时'}
                    {demand.salary_type === 'daily' && '按天'}
                    {demand.salary_type === 'piece' && '按件'}
                    {demand.salary_type === 'monthly' && '按月'}
                  </p>
                  <p className="text-sm opacity-90 mt-1">
                    {demand.payment_method === 'prepay' && '预付款'}
                    {demand.payment_method === 'after' && '完工后付款'}
                    {demand.payment_method === 'periodic' && '定期付款'}
                  </p>
                </div>
              </div>
            </div>

            {/* 竞争提示 */}
            {demand.response_count > 0 && (
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                <div className="flex items-center text-sm">
                  <IconUser className="mr-2 text-orange-500" />
                  <span className="text-gray-700">
                    已有 <span className="font-bold text-orange-600">{demand.response_count}</span> 人响应，
                    {demand.response_count > 10 ? '竞争激烈，尽快响应！' : '机会难得，不要错过！'}
                  </span>
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* 工作详情卡片 */}
        <Card title="工作详情">
          <Descriptions
            column={1}
            data={[
              {
                label: '需求人数',
                value: `${demand.num_workers}人`,
              },
              {
                label: '工作时间',
                value: (
                  <div>
                    <div className="flex items-center mb-1">
                      <IconCalendar className="mr-2 text-green-500" />
                      <span>{demand.start_date} 至 {demand.end_date}</span>
                    </div>
                    <div className="text-sm text-gray-600">
                      每日工时：{demand.work_time || '8:00-18:00'}
                    </div>
                  </div>
                ),
              },
              {
                label: '工作地址',
                value: (
                  <div className="flex items-start justify-between">
                    <div className="flex items-start flex-1">
                      <IconLocation className="mr-2 mt-1 text-green-500" />
                      <span>{demand.work_address}</span>
                    </div>
                    <Button
                      type="text"
                      size="small"
                      onClick={navigateToLocation}
                    >
                      导航
                    </Button>
                  </div>
                ),
              },
            ]}
          />

          <Divider />

          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-gray-800 mb-2 flex items-center">
                <span className="inline-block w-1 h-4 bg-green-500 rounded mr-2"></span>
                工作内容
              </h4>
              <p className="text-gray-600 whitespace-pre-line leading-relaxed">
                {demand.description}
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-gray-800 mb-2 flex items-center">
                <span className="inline-block w-1 h-4 bg-green-500 rounded mr-2"></span>
                岗位要求
              </h4>
              <p className="text-gray-600 whitespace-pre-line leading-relaxed">
                {demand.requirements}
              </p>
            </div>
          </div>
        </Card>

        {/* 企业信息卡片 */}
        <Card title="企业信息">
          <div className="space-y-3">
            <div className="flex items-center">
              <Avatar size={50} style={{ backgroundColor: '#3370ff' }}>
                企
              </Avatar>
              <div className="ml-3">
                <h4 className="font-semibold text-gray-800">
                  {demand.enterprise_name || '某某企业'}
                </h4>
                <div className="flex items-center text-sm text-gray-600 mt-1">
                  <IconStar className="text-yellow-500 mr-1" />
                  <span>信用良好</span>
                  <span className="mx-2">|</span>
                  <span>已发布 {demand.enterprise_published_demands || 0} 个需求</span>
                </div>
              </div>
            </div>

            <Divider style={{ margin: '12px 0' }} />

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center text-gray-700">
                  <IconUser className="mr-2 text-green-500" />
                  <span>联系人：{demand.contact_name}</span>
                </div>
                <Button
                  type="outline"
                  size="small"
                  icon={<IconPhone />}
                  onClick={contactEnterprise}
                >
                  联系企业
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* 温馨提示 */}
        <Card>
          <div className="bg-blue-50 rounded-lg p-4">
            <h4 className="font-semibold text-blue-800 mb-2">💡 温馨提示：</h4>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
              <li>响应前请仔细阅读工作内容和要求</li>
              <li>确保自己能够按时完成工作</li>
              <li>保持诚信，不要随意违约</li>
              <li>如有疑问可先联系企业咨询</li>
              <li>注意保护个人隐私和财产安全</li>
            </ul>
          </div>
        </Card>

        {/* 其他信息 */}
        <Card>
          <div className="text-xs text-gray-500 space-y-1">
            <p>发布时间：{demand.created_at}</p>
            <p>需求编号：{demand.id}</p>
          </div>
        </Card>
      </div>

      {/* 底部操作栏 */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4 flex gap-3">
        <Button
          type="outline"
          size="large"
          icon={<IconPhone />}
          onClick={contactEnterprise}
        >
          联系企业
        </Button>
        <Button
          type="primary"
          size="large"
          onClick={handleResponse}
          className="flex-1"
        >
          立即响应
        </Button>
      </div>
    </div>
  );
}
