'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  Button,
  Form,
  Input,
  InputNumber,
  Radio,
  Message,
  Spin,
  Modal,
  Image,
} from '@arco-design/web-react';
import {
  IconLeft,
  IconCheckCircle,
  IconCloseCircle,
} from '@arco-design/web-react/icon';
import api from '@/lib/api';

const FormItem = Form.Item;
const TextArea = Input.TextArea;

interface OrderDetail {
  id: string;
  demand_title: string;
  worker_name: string;
  worker_phone: string;
  salary_amount: number;
  salary_type: string;
  order_amount: number;
  service_fee: number;
  total_amount: number;
  start_date: string;
  end_date: string;
  actual_work_days: number | null;
  completion_remark: string | null;
  completion_attachments: string[] | null;
}

export default function OrderVerifyPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { id } = params;
  const [form] = Form.useForm();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [verifyResult, setVerifyResult] = useState<'pass' | 'reject'>('pass');

  // 加载订单详情
  const loadOrderDetail = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/orders/${id}`);
      setOrder(response.data);
      
      // 预填充工作天数
      if (response.data.actual_work_days) {
        form.setFieldValue('actual_work_days', response.data.actual_work_days);
      }
    } catch (error) {
      Message.error('加载失败');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrderDetail();
  }, [id]);

  // 计算实际金额
  const calculateActualAmount = (days: number) => {
    if (!order) return 0;
    return days * order.salary_amount;
  };

  // 提交验收
  const handleSubmit = async () => {
    try {
      await form.validate();
      const values = form.getFieldsValue();

      Modal.confirm({
        title: verifyResult === 'pass' ? '确认验收通过？' : '确认拒绝订单？',
        content: verifyResult === 'pass' 
          ? `验收通过后，将支付 ¥${values.actual_amount} 给工人。`
          : '拒绝后，工人需要重新提交完成情况。',
        onOk: async () => {
          setSubmitting(true);
          try {
            const payload = {
              verify_result: verifyResult,
              verify_remark: values.verify_remark,
              ...(verifyResult === 'pass' ? {
                actual_work_days: values.actual_work_days,
                actual_amount: values.actual_amount,
              } : {
                reject_reason: values.reject_reason,
              }),
            };

            await api.post(`/orders/${id}/verify`, payload);
            
            Message.success(verifyResult === 'pass' ? '验收成功' : '已拒绝订单');
            router.push('/enterprise/orders?activeTab=completed');
          } catch (error: any) {
            Message.error(error.response?.data?.error || '操作失败');
          } finally {
            setSubmitting(false);
          }
        },
      });
    } catch (error) {
      console.error('Validation error:', error);
    }
  };

  if (loading || !order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Spin />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* 头部 */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="flex items-center px-4 py-4">
          <Button
            type="text"
            icon={<IconLeft />}
            onClick={() => router.back()}
            className="mr-2"
          />
          <h1 className="text-lg font-semibold">订单验收</h1>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* 订单基本信息 */}
        <Card>
          <div className="space-y-3">
            <div>
              <div className="text-gray-500 text-sm">需求标题</div>
              <div className="text-gray-800 font-medium">{order.demand_title}</div>
            </div>
            <div>
              <div className="text-gray-500 text-sm">工人</div>
              <div className="text-gray-800">{order.worker_name} {order.worker_phone}</div>
            </div>
            <div>
              <div className="text-gray-500 text-sm">工作日期</div>
              <div className="text-gray-800">
                {order.start_date} 至 {order.end_date}
              </div>
            </div>
          </div>
        </Card>

        {/* 完成情况 */}
        <Card title="工人提交的完成情况">
          <div className="space-y-3">
            {order.actual_work_days && (
              <div>
                <div className="text-gray-500 text-sm">实际工作天数</div>
                <div className="text-gray-800 font-medium">{order.actual_work_days} 天</div>
              </div>
            )}
            {order.completion_remark && (
              <div>
                <div className="text-gray-500 text-sm">工作说明</div>
                <div className="text-gray-800 whitespace-pre-line">
                  {order.completion_remark}
                </div>
              </div>
            )}
            {order.completion_attachments && order.completion_attachments.length > 0 && (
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
            )}
          </div>
        </Card>

        {/* 验收表单 */}
        <Card title="验收信息">
          <Form
            form={form}
            layout="vertical"
            autoComplete="off"
          >
            <FormItem
              label="验收结果"
              field="verify_result"
              rules={[{ required: true, message: '请选择验收结果' }]}
            >
              <Radio.Group
                value={verifyResult}
                onChange={setVerifyResult}
              >
                <Radio value="pass">
                  <div className="flex items-center">
                    <IconCheckCircle className="text-green-500 mr-1" />
                    <span>验收通过</span>
                  </div>
                </Radio>
                <Radio value="reject">
                  <div className="flex items-center">
                    <IconCloseCircle className="text-red-500 mr-1" />
                    <span>拒绝验收</span>
                  </div>
                </Radio>
              </Radio.Group>
            </FormItem>

            {verifyResult === 'pass' ? (
              <>
                <FormItem
                  label="实际工作天数"
                  field="actual_work_days"
                  rules={[
                    { required: true, message: '请输入实际工作天数' },
                    { 
                      type: 'number',
                      min: 1,
                      message: '工作天数至少为1天',
                    },
                  ]}
                >
                  <InputNumber
                    placeholder="请输入实际工作天数"
                    min={1}
                    precision={0}
                    style={{ width: '100%' }}
                    onChange={(value) => {
                      if (value) {
                        const amount = calculateActualAmount(value as number);
                        form.setFieldValue('actual_amount', amount);
                      }
                    }}
                  />
                </FormItem>

                <FormItem
                  label="实际应付金额"
                  field="actual_amount"
                  rules={[
                    { required: true, message: '请输入实际应付金额' },
                    { 
                      type: 'number',
                      min: 0.01,
                      message: '金额必须大于0',
                    },
                  ]}
                >
                  <InputNumber
                    placeholder="请输入实际应付金额"
                    min={0.01}
                    precision={2}
                    style={{ width: '100%' }}
                    prefix="¥"
                  />
                </FormItem>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                  <div className="text-sm text-blue-700">
                    💡 单价：¥{order.salary_amount}/{order.salary_type === 'daily' ? '天' : '小时'}
                  </div>
                </div>

                <FormItem
                  label="验收备注"
                  field="verify_remark"
                >
                  <TextArea
                    placeholder="请输入验收备注（可选）"
                    maxLength={500}
                    showWordLimit
                    autoSize={{ minRows: 3, maxRows: 6 }}
                  />
                </FormItem>
              </>
            ) : (
              <FormItem
                label="拒绝原因"
                field="reject_reason"
                rules={[{ required: true, message: '请输入拒绝原因' }]}
              >
                <TextArea
                  placeholder="请详细说明拒绝原因，以便工人重新提交"
                  maxLength={500}
                  showWordLimit
                  autoSize={{ minRows: 4, maxRows: 8 }}
                />
              </FormItem>
            )}
          </Form>
        </Card>

        {/* 底部操作栏 */}
        <div className="fixed bottom-0 left-0 right-0 bg-white shadow-lg p-4 flex gap-3">
          <Button
            size="large"
            onClick={() => router.back()}
            className="flex-1"
          >
            取消
          </Button>
          <Button
            type="primary"
            size="large"
            loading={submitting}
            onClick={handleSubmit}
            className="flex-1"
          >
            {verifyResult === 'pass' ? '确认验收' : '确认拒绝'}
          </Button>
        </div>
      </div>
    </div>
  );
}
