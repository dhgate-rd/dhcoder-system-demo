'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  Card,
  Button,
  Message,
  Form,
  Input,
  Upload,
  Checkbox,
} from '@arco-design/web-react';
import { IconCamera } from '@arco-design/web-react/icon';
import api from '@/lib/api';
import PageHeader from '@/components/common/PageHeader';

const FormItem = Form.Item;
const TextArea = Input.TextArea;

interface SubmitForm {
  completion_note: string;
  completion_images: string[];
  confirm: boolean;
}

export default function SubmitOrderPage() {
  const router = useRouter();
  const params = useParams();
  const orderId = params.id as string;

  const [form] = Form.useForm<SubmitForm>();
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState<any[]>([]);

  // 提交完成
  const handleSubmit = async (values: SubmitForm) => {
    if (!values.confirm) {
      Message.warning('请确认工作已完成');
      return;
    }

    if (fileList.length === 0) {
      Message.warning('请至少上传一张完工照片');
      return;
    }

    setLoading(true);
    try {
      await api.put(`/orders/${orderId}`, {
        work_end_time: new Date().toISOString(),
        actual_work_days: 1, // 这里可以根据实际情况调整
        completion_remark: values.completion_note,
        completion_attachments: fileList.map(file => file.url || file.response?.url),
      });

      Message.success('提交成功，等待企业验收');
      setTimeout(() => {
        router.push('/worker/orders');
      }, 1500);
    } catch (error: any) {
      Message.error(error.response?.data?.message || '提交失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <PageHeader title="提交完成" />

      <div className="p-4 space-y-4">
        {/* 提示卡片 */}
        <Card>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-800 mb-2">📋 提交说明：</h4>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
              <li>请确保工作已按要求完成</li>
              <li>上传清晰的完工照片作为凭证</li>
              <li>填写工作完成情况说明</li>
              <li>提交后等待企业验收</li>
              <li>验收通过后薪酬将自动结算</li>
            </ul>
          </div>
        </Card>

        {/* 提交表单 */}
        <Card title="完工信息">
          <Form
            form={form}
            layout="vertical"
            onSubmit={handleSubmit}
            autoComplete="off"
          >
            <FormItem
              label="完工照片"
              field="completion_images"
              rules={[{ required: true, message: '请上传完工照片' }]}
            >
              <Upload
                listType="picture-card"
                fileList={fileList}
                onChange={setFileList}
                multiple
                accept="image/*"
                limit={9}
                tip="最多上传9张照片，每张不超过5MB"
              />
              <div className="flex items-center text-sm text-gray-600 mt-2">
                <IconCamera className="mr-2" />
                <span>建议拍摄工作现场全景、细节特写等</span>
              </div>
            </FormItem>

            <FormItem
              label="完成说明"
              field="completion_note"
              rules={[
                { required: true, message: '请填写完成说明' },
                { minLength: 10, message: '至少10个字符' },
              ]}
            >
              <TextArea
                placeholder="请简要说明工作完成情况、遇到的问题、需要企业注意的事项等（至少10字）"
                rows={5}
                maxLength={500}
                showWordLimit
              />
            </FormItem>

            <FormItem>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h4 className="font-semibold text-yellow-800 mb-2">⚠️ 重要提示：</h4>
                <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                  <li>提交后无法撤回，请确认工作已完成</li>
                  <li>企业有3个工作日的验收期</li>
                  <li>如验收不通过，可能需要返工</li>
                  <li>虚假提交将影响信用评分</li>
                </ul>
              </div>
            </FormItem>

            <FormItem
              field="confirm"
              rules={[
                {
                  validator: (value, cb) => {
                    if (!value) {
                      cb('请确认工作已完成');
                    } else {
                      cb();
                    }
                  },
                },
              ]}
            >
              <Checkbox>
                我确认已按要求完成全部工作，照片真实有效
              </Checkbox>
            </FormItem>

            <FormItem>
              <div className="flex gap-3">
                <Button
                  size="large"
                  onClick={() => router.back()}
                >
                  取消
                </Button>
                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  loading={loading}
                  className="flex-1"
                >
                  提交验收
                </Button>
              </div>
            </FormItem>
          </Form>
        </Card>

        {/* 验收流程 */}
        <Card title="验收流程">
          <div className="space-y-3">
            <div className="flex items-start">
              <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold mr-3 flex-shrink-0">
                1
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-800">工人提交完成</h4>
                <p className="text-sm text-gray-600 mt-1">
                  上传完工照片和说明
                </p>
              </div>
            </div>

            <div className="flex items-start">
              <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold mr-3 flex-shrink-0">
                2
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-800">企业验收</h4>
                <p className="text-sm text-gray-600 mt-1">
                  企业检查工作质量，3个工作日内完成验收
                </p>
              </div>
            </div>

            <div className="flex items-start">
              <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold mr-3 flex-shrink-0">
                3
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-800">薪酬结算</h4>
                <p className="text-sm text-gray-600 mt-1">
                  验收通过后自动结算，3个工作日内到账
                </p>
              </div>
            </div>

            <div className="flex items-start">
              <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center font-semibold mr-3 flex-shrink-0">
                ✓
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-800">订单完成</h4>
                <p className="text-sm text-gray-600 mt-1">
                  可对企业进行评价
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
