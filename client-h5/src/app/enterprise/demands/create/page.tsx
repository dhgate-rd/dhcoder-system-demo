'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Form,
  Input,
  Button,
  Message,
  Select,
  DatePicker,
  InputNumber,
  Radio,
} from '@arco-design/web-react';
import { IconLocation, IconCalendar, IconUser } from '@arco-design/web-react/icon';
import api from '@/lib/api';

const FormItem = Form.Item;
const Option = Select.Option;
const TextArea = Input.TextArea;

interface DemandForm {
  title: string;
  category: string;
  description: string;
  requirements: string;
  num_workers: number;
  work_address: string;
  work_location: {
    province: string;
    city: string;
    district: string;
    detail: string;
    longitude: number;
    latitude: number;
  };
  start_date: string;
  end_date: string;
  work_time: string;
  salary_type: 'hourly' | 'daily' | 'piece' | 'monthly';
  salary_amount: number;
  salary_unit: string;
  payment_method: 'prepay' | 'after' | 'periodic';
  contact_name: string;
  contact_phone: string;
  urgency: 'low' | 'medium' | 'high';
}

export default function CreateDemandPage() {
  const router = useRouter();
  const [form] = Form.useForm<DemandForm>();
  const [loading, setLoading] = useState(false);
  const [salaryType, setSalaryType] = useState<string>('daily');

  // 选择地址（集成高德地图）
  const selectAddress = () => {
    // TODO: 集成高德地图API
    Message.info('地图选址功能开发中');
  };

  // 获取当前位置
  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          Message.success('定位成功');
          // TODO: 将经纬度转换为地址
        },
        (error) => {
          Message.error('定位失败，请手动输入地址');
        }
      );
    } else {
      Message.error('您的浏览器不支持定位功能');
    }
  };

  // 提交需求
  const handleSubmit = async (values: DemandForm) => {
    setLoading(true);
    try {
      const response = await api.post('/demands', values);

      Message.success('需求发布成功！');
      setTimeout(() => {
        router.push('/enterprise/demands');
      }, 1500);
    } catch (error: any) {
      Message.error(error.response?.data?.message || '发布失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-800">发布用工需求</h1>
            <p className="text-gray-600 text-sm mt-1">请详细填写需求信息，以便工人快速响应</p>
          </div>

          <Form
            form={form}
            layout="vertical"
            onSubmit={handleSubmit}
            autoComplete="off"
          >
            {/* 基本信息 */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 border-l-4 border-blue-500 pl-3">
                基本信息
              </h3>

              <FormItem
                label="需求标题"
                field="title"
                rules={[
                  { required: true, message: '请输入需求标题' },
                  { maxLength: 50, message: '标题不能超过50个字符' },
                ]}
              >
                <Input
                  placeholder="例如：工厂搬运工招聘"
                  size="large"
                  showWordLimit
                  maxLength={50}
                />
              </FormItem>

              <FormItem
                label="需求类别"
                field="category"
                rules={[{ required: true, message: '请选择需求类别' }]}
              >
                <Select placeholder="请选择需求类别" size="large">
                  <Option value="construction">建筑施工</Option>
                  <Option value="logistics">物流搬运</Option>
                  <Option value="manufacturing">生产制造</Option>
                  <Option value="service">服务保洁</Option>
                  <Option value="installation">安装维修</Option>
                  <Option value="decoration">装修装饰</Option>
                  <Option value="agriculture">农业生产</Option>
                  <Option value="other">其他</Option>
                </Select>
              </FormItem>

              <FormItem
                label="需求人数"
                field="num_workers"
                rules={[{ required: true, message: '请输入需求人数' }]}
              >
                <InputNumber
                  placeholder="请输入需求人数"
                  size="large"
                  min={1}
                  max={999}
                  suffix="人"
                  style={{ width: '100%' }}
                />
              </FormItem>

              <FormItem
                label="紧急程度"
                field="urgency"
                rules={[{ required: true, message: '请选择紧急程度' }]}
                initialValue="medium"
              >
                <Radio.Group>
                  <Radio value="low">
                    <span className="text-green-600">不紧急</span>
                  </Radio>
                  <Radio value="medium">
                    <span className="text-orange-600">一般</span>
                  </Radio>
                  <Radio value="high">
                    <span className="text-red-600">紧急</span>
                  </Radio>
                </Radio.Group>
              </FormItem>
            </div>

            {/* 工作详情 */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 border-l-4 border-blue-500 pl-3">
                工作详情
              </h3>

              <FormItem
                label="工作内容描述"
                field="description"
                rules={[
                  { required: true, message: '请输入工作内容描述' },
                  { minLength: 20, message: '描述不能少于20个字符' },
                ]}
              >
                <TextArea
                  placeholder="请详细描述工作内容、工作环境等信息"
                  rows={5}
                  maxLength={1000}
                  showWordLimit
                />
              </FormItem>

              <FormItem
                label="岗位要求"
                field="requirements"
                rules={[{ required: true, message: '请输入岗位要求' }]}
              >
                <TextArea
                  placeholder="例如：年龄18-50岁，身体健康，能吃苦耐劳"
                  rows={3}
                  maxLength={500}
                  showWordLimit
                />
              </FormItem>

              <FormItem
                label="工作地址"
                field="work_address"
                rules={[{ required: true, message: '请输入工作地址' }]}
              >
                <Input
                  prefix={<IconLocation />}
                  placeholder="请输入详细地址或点击地图选址"
                  size="large"
                  suffix={
                    <div className="space-x-2">
                      <Button type="text" size="small" onClick={getCurrentLocation}>
                        定位
                      </Button>
                      <Button type="text" size="small" onClick={selectAddress}>
                        地图
                      </Button>
                    </div>
                  }
                />
              </FormItem>
            </div>

            {/* 时间安排 */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 border-l-4 border-blue-500 pl-3">
                时间安排
              </h3>

              <div className="grid grid-cols-2 gap-4">
                <FormItem
                  label="开始日期"
                  field="start_date"
                  rules={[{ required: true, message: '请选择开始日期' }]}
                >
                  <DatePicker
                    style={{ width: '100%' }}
                    size="large"
                    disabledDate={(current) => current.isBefore(new Date())}
                  />
                </FormItem>

                <FormItem
                  label="结束日期"
                  field="end_date"
                  rules={[{ required: true, message: '请选择结束日期' }]}
                >
                  <DatePicker
                    style={{ width: '100%' }}
                    size="large"
                    disabledDate={(current) => current.isBefore(new Date())}
                  />
                </FormItem>
              </div>

              <FormItem
                label="工作时间"
                field="work_time"
                rules={[{ required: true, message: '请输入工作时间' }]}
              >
                <Input
                  prefix={<IconCalendar />}
                  placeholder="例如：8:00-18:00，中午休息1小时"
                  size="large"
                />
              </FormItem>
            </div>

            {/* 薪酬设置 */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 border-l-4 border-blue-500 pl-3">
                薪酬设置
              </h3>

              <FormItem
                label="计薪方式"
                field="salary_type"
                rules={[{ required: true, message: '请选择计薪方式' }]}
                initialValue="daily"
              >
                <Radio.Group onChange={(value) => setSalaryType(value)}>
                  <Radio value="hourly">按小时</Radio>
                  <Radio value="daily">按天</Radio>
                  <Radio value="piece">按件</Radio>
                  <Radio value="monthly">按月</Radio>
                </Radio.Group>
              </FormItem>

              <div className="grid grid-cols-2 gap-4">
                <FormItem
                  label="薪酬金额"
                  field="salary_amount"
                  rules={[{ required: true, message: '请输入薪酬金额' }]}
                >
                  <InputNumber
                    placeholder="请输入金额"
                    size="large"
                    min={0}
                    precision={2}
                    prefix="¥"
                    style={{ width: '100%' }}
                  />
                </FormItem>

                <FormItem label="单位" field="salary_unit">
                  <Input
                    placeholder={
                      salaryType === 'hourly'
                        ? '元/小时'
                        : salaryType === 'daily'
                        ? '元/天'
                        : salaryType === 'piece'
                        ? '元/件'
                        : '元/月'
                    }
                    size="large"
                    disabled
                  />
                </FormItem>
              </div>

              <FormItem
                label="支付方式"
                field="payment_method"
                rules={[{ required: true, message: '请选择支付方式' }]}
                initialValue="after"
              >
                <Radio.Group>
                  <Radio value="prepay">预付（先付款后工作）</Radio>
                  <Radio value="after">完工付（完工后付款）</Radio>
                  <Radio value="periodic">定期付（按周期付款）</Radio>
                </Radio.Group>
              </FormItem>
            </div>

            {/* 联系方式 */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 border-l-4 border-blue-500 pl-3">
                联系方式
              </h3>

              <div className="grid grid-cols-2 gap-4">
                <FormItem
                  label="联系人"
                  field="contact_name"
                  rules={[{ required: true, message: '请输入联系人姓名' }]}
                >
                  <Input
                    prefix={<IconUser />}
                    placeholder="请输入联系人姓名"
                    size="large"
                  />
                </FormItem>

                <FormItem
                  label="联系电话"
                  field="contact_phone"
                  rules={[
                    { required: true, message: '请输入联系电话' },
                    {
                      pattern: /^1[3-9]\d{9}$/,
                      message: '请输入正确的手机号',
                    },
                  ]}
                >
                  <Input
                    placeholder="请输入联系电话"
                    size="large"
                  />
                </FormItem>
              </div>
            </div>

            {/* 温馨提示 */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <h4 className="font-semibold text-blue-800 mb-2">💡 发布提示：</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                <li>需求信息越详细，越容易获得工人响应</li>
                <li>薪酬标准建议参考市场行情</li>
                <li>发布后可在"我的需求"中查看和管理</li>
                <li>工人响应后您将收到通知</li>
              </ul>
            </div>

            {/* 提交按钮 */}
            <div className="flex gap-4">
              <Button size="large" onClick={() => router.back()}>
                取消
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                loading={loading}
                className="flex-1"
              >
                发布需求
              </Button>
            </div>
          </Form>
        </div>
      </div>
    </div>
  );
}
