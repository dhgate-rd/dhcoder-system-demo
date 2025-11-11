'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  Card,
  Button,
  Message,
  Form,
  Input,
  Checkbox,
  Spin,
  Tag,
} from '@arco-design/web-react';
import { IconLeft } from '@arco-design/web-react/icon';
import api from '@/lib/api';
import { useUserStore } from '@/store/userStore';
import type { Demand } from '@/types/demand';

const FormItem = Form.Item;
const TextArea = Input.TextArea;

interface ResponseForm {
  message: string;
  agree_terms: boolean;
}

export default function WorkerResponsePage() {
  const router = useRouter();
  const params = useParams();
  const demandId = params.id as string;
  const { user, isAuthenticated } = useUserStore();

  const [form] = Form.useForm<ResponseForm>();
  const [demand, setDemand] = useState<Demand | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // 加载需求详情
  const loadDemand = async () => {
    try {
      const response = await api.get(`/demands/${demandId}`);
      setDemand(response.data);
    } catch (error: any) {
      Message.error(error.response?.data?.message || '加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      Message.warning('请先登录');
      router.push('/worker/login');
      return;
    }

    // 检查是否已实名认证
    if (user && !user.is_verified) {
      Message.warning('请先完成实名认证');
      router.push('/worker/auth');
      return;
    }

    loadDemand();
  }, [demandId, isAuthenticated, user]);

  // 提交响应
  const handleSubmit = async (values: ResponseForm) => {
    if (!values.agree_terms) {
      Message.warning('请同意服务条款');
      return;
    }

    setSubmitting(true);
    try {
      await api.post(`/demands/${demandId}/responses`, {
        quoted_price: 280, // 这里可以根据需求动态设置
        estimated_completion: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7天后
        advantages: values.message,
      });

      Message.success('响应成功！');
      setTimeout(() => {
        router.push('/worker/demands');
      }, 1500);
    } catch (error: any) {
      Message.error(error.response?.data?.message || '响应失败，请重试');
    } finally {
      setSubmitting(false);
    }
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
    <div className="min-h-screen bg-gray-50">
      {/* 头部 */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="px-4 py-4 flex items-center">
          <Button
            type="text"
            icon={<IconLeft />}
            onClick={() => router.back()}
          />
          <h1 className="text-lg font-semibold ml-2">响应需求</h1>
        </div>
      </div>

      {/* 内容区域 */}
      <div className="p-4 space-y-4">
        {/* 需求信息卡片 */}
        <Card>
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Tag color={demand.urgency === 'high' ? 'red' : 'orange'}>
                {demand.urgency === 'high' ? '紧急' : '一般'}
              </Tag>
              <Tag>{demand.category}</Tag>
            </div>

            <h3 className="text-lg font-semibold text-gray-800">
              {demand.title}
            </h3>

            <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-lg p-4 text-white">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm opacity-90">薪酬</p>
                  <p className="text-2xl font-bold">
                    ¥{demand.salary_amount}
                    <span className="text-base font-normal opacity-90 ml-1">
                      /
                      {demand.salary_type === 'hourly' && '小时'}
                      {demand.salary_type === 'daily' && '天'}
                      {demand.salary_type === 'piece' && '件'}
                      {demand.salary_type === 'monthly' && '月'}
                    </span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm opacity-90">工期</p>
                  <p className="text-base">
                    {demand.start_date} 至 {demand.end_date}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-gray-600 mb-1">需求人数</p>
                <p className="font-semibold text-gray-800">{demand.num_workers}人</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-gray-600 mb-1">已响应</p>
                <p className="font-semibold text-orange-600">{demand.response_count}人</p>
              </div>
            </div>
          </div>
        </Card>

        {/* 个人信息确认 */}
        <Card title="个人信息">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">姓名：</span>
              <span className="font-semibold">{user?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">手机号：</span>
              <span className="font-semibold">{user?.phone}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">实名认证：</span>
              <Tag color="green">已认证</Tag>
            </div>
          </div>
        </Card>

        {/* 响应表单 */}
        <Card title="响应信息">
          <Form
            form={form}
            layout="vertical"
            onSubmit={handleSubmit}
            autoComplete="off"
          >
            <FormItem
              label="自我介绍"
              field="message"
              rules={[
                { required: true, message: '请填写自我介绍' },
                { minLength: 20, message: '至少20个字符' },
              ]}
            >
              <TextArea
                placeholder="请简要介绍您的工作经验、技能特长等，让企业更了解您（至少20字）"
                rows={6}
                maxLength={500}
                showWordLimit
              />
            </FormItem>

            <FormItem>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-800 mb-2">💡 响应建议：</h4>
                <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                  <li>突出您的相关工作经验</li>
                  <li>说明您能胜任这份工作的原因</li>
                  <li>表达您的工作态度和责任心</li>
                  <li>如有疑问可在介绍中提出</li>
                </ul>
              </div>
            </FormItem>

            <FormItem
              field="agree_terms"
              rules={[
                {
                  validator: (value, cb) => {
                    if (!value) {
                      cb('请同意服务条款');
                    } else {
                      cb();
                    }
                  },
                },
              ]}
            >
              <Checkbox>
                我已阅读并同意
                <a href="/terms" className="text-green-600 mx-1">
                  《服务条款》
                </a>
                和
                <a href="/privacy" className="text-green-600 mx-1">
                  《隐私政策》
                </a>
              </Checkbox>
            </FormItem>

            {/* 重要提示 */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
              <h4 className="font-semibold text-yellow-800 mb-2">⚠️ 重要提示：</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                <li>响应后企业将看到您的联系方式</li>
                <li>请保持手机畅通，及时接听企业来电</li>
                <li>如被企业接受，将自动创建订单</li>
                <li>请勿随意响应，珍惜每次工作机会</li>
                <li>违约将影响您的信用评分</li>
              </ul>
            </div>

            <FormItem>
              <Button
                type="primary"
                htmlType="submit"
                long
                size="large"
                loading={submitting}
              >
                确认响应
              </Button>
            </FormItem>
          </Form>
        </Card>
      </div>
    </div>
  );
}
