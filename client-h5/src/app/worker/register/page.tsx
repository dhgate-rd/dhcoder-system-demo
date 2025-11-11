'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Form, Input, Button, Message, Select, Radio } from '@arco-design/web-react';
import { IconUser, IconLock, IconPhone, IconIdcard } from '@arco-design/web-react/icon';
import { post } from '@/lib/api';

const FormItem = Form.Item;
const Option = Select.Option;

interface RegisterForm {
  name: string;
  phone: string;
  id_card: string;
  gender: 'male' | 'female';
  birth_date: string;
  education: string;
  skills: string[];
  password: string;
  confirm_password: string;
  sms_code: string;
}

export default function WorkerRegisterPage() {
  const router = useRouter();
  const [form] = Form.useForm<RegisterForm>();
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);

  // 发送验证码
  const sendSmsCode = async () => {
    const phone = form.getFieldValue('phone');
    if (!phone) {
      Message.warning('请先输入手机号');
      return;
    }

    if (!/^1[3-9]\d{9}$/.test(phone)) {
      Message.warning('请输入正确的手机号');
      return;
    }

    try {
      // Mock 验证码：123456
      Message.success('验证码已发送（Mock: 123456）');
      
      // 开始倒计时
      setCountdown(60);
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (error: any) {
      Message.error(error.response?.data?.message || '发送失败，请重试');
    }
  };

  // 提交注册
  const handleSubmit = async (values: RegisterForm) => {
    setLoading(true);
    try {
      const response = await post('/auth/register/worker', {
        name: values.name,
        phone: values.phone,
        password: values.password,
        id_card_no: values.id_card,
        verification_code: values.sms_code,
      });

      Message.success('注册成功！');
      setTimeout(() => {
        router.push('/worker/login');
      }, 1500);
    } catch (error: any) {
      Message.error(error.response?.data?.message || '注册失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">工人注册</h1>
            <p className="text-gray-600">加入我们，开启您的职业之旅</p>
          </div>

          <Form
            form={form}
            layout="vertical"
            onSubmit={handleSubmit}
            autoComplete="off"
          >
            {/* 基本信息 */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">
                基本信息
              </h3>

              <FormItem
                label="姓名"
                field="name"
                rules={[
                  { required: true, message: '请输入姓名' },
                  {
                    pattern: /^[\u4e00-\u9fa5]{2,10}$/,
                    message: '请输入2-10位中文姓名',
                  },
                ]}
              >
                <Input
                  prefix={<IconUser />}
                  placeholder="请输入真实姓名"
                  size="large"
                />
              </FormItem>

              <FormItem
                label="手机号"
                field="phone"
                rules={[
                  { required: true, message: '请输入手机号' },
                  {
                    pattern: /^1[3-9]\d{9}$/,
                    message: '请输入正确的手机号',
                  },
                ]}
              >
                <Input
                  prefix={<IconPhone />}
                  placeholder="请输入手机号"
                  size="large"
                />
              </FormItem>

              <FormItem
                label="身份证号"
                field="id_card"
                rules={[
                  { required: true, message: '请输入身份证号' },
                  {
                    pattern: /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/,
                    message: '请输入正确的身份证号',
                  },
                ]}
              >
                <Input
                  prefix={<IconIdcard />}
                  placeholder="请输入18位身份证号"
                  size="large"
                  maxLength={18}
                />
              </FormItem>

              <FormItem
                label="性别"
                field="gender"
                rules={[{ required: true, message: '请选择性别' }]}
                initialValue="male"
              >
                <Radio.Group>
                  <Radio value="male">男</Radio>
                  <Radio value="female">女</Radio>
                </Radio.Group>
              </FormItem>

              <FormItem
                label="出生日期"
                field="birth_date"
                rules={[{ required: true, message: '请输入出生日期' }]}
              >
                <Input
                  type="date"
                  placeholder="请选择出生日期"
                  size="large"
                />
              </FormItem>
            </div>

            {/* 职业信息 */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">
                职业信息
              </h3>

              <FormItem
                label="学历"
                field="education"
                rules={[{ required: true, message: '请选择学历' }]}
              >
                <Select placeholder="请选择学历" size="large">
                  <Option value="primary">小学</Option>
                  <Option value="junior">初中</Option>
                  <Option value="senior">高中/中专</Option>
                  <Option value="college">大专</Option>
                  <Option value="bachelor">本科</Option>
                  <Option value="master">硕士及以上</Option>
                </Select>
              </FormItem>

              <FormItem
                label="技能特长"
                field="skills"
                rules={[{ required: true, message: '请选择至少一项技能' }]}
              >
                <Select
                  mode="multiple"
                  placeholder="请选择您的技能（可多选）"
                  size="large"
                  maxTagCount={3}
                >
                  <Option value="construction">建筑施工</Option>
                  <Option value="plumbing">水电安装</Option>
                  <Option value="carpentry">木工</Option>
                  <Option value="welding">焊接</Option>
                  <Option value="painting">油漆涂装</Option>
                  <Option value="electrician">电工</Option>
                  <Option value="mechanic">机械维修</Option>
                  <Option value="cleaning">清洁保洁</Option>
                  <Option value="logistics">物流搬运</Option>
                  <Option value="other">其他</Option>
                </Select>
              </FormItem>
            </div>

            {/* 账号设置 */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">
                账号设置
              </h3>

              <FormItem
                label="登录密码"
                field="password"
                rules={[
                  { required: true, message: '请输入登录密码' },
                  {
                    minLength: 6,
                    message: '密码长度不能少于6位',
                  },
                ]}
              >
                <Input.Password
                  prefix={<IconLock />}
                  placeholder="请输入密码（至少6位）"
                  size="large"
                />
              </FormItem>

              <FormItem
                label="确认密码"
                field="confirm_password"
                rules={[
                  { required: true, message: '请再次输入密码' },
                  {
                    validator: (value, cb) => {
                      if (value && value !== form.getFieldValue('password')) {
                        return cb('两次输入的密码不一致');
                      }
                      cb();
                    },
                  },
                ]}
              >
                <Input.Password
                  prefix={<IconLock />}
                  placeholder="请再次输入密码"
                  size="large"
                />
              </FormItem>

              <FormItem
                label="短信验证码"
                field="sms_code"
                rules={[
                  { required: true, message: '请输入验证码' },
                  {
                    pattern: /^\d{6}$/,
                    message: '请输入6位数字验证码',
                  },
                ]}
              >
                <Input
                  placeholder="请输入验证码"
                  size="large"
                  suffix={
                    <Button
                      type="text"
                      onClick={sendSmsCode}
                      disabled={countdown > 0}
                    >
                      {countdown > 0 ? `${countdown}秒后重试` : '发送验证码'}
                    </Button>
                  }
                />
              </FormItem>
            </div>

            {/* 提示信息 */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-sm text-gray-700 mb-6">
              <h4 className="font-semibold mb-2 text-green-800">注册须知：</h4>
              <ul className="list-disc list-inside space-y-1">
                <li>请确保填写的个人信息真实有效</li>
                <li>注册完成后需要进行实名认证才能接单</li>
                <li>实名认证需要上传身份证照片</li>
                <li>平台承诺保护您的个人隐私信息</li>
              </ul>
            </div>

            {/* 提交按钮 */}
            <FormItem>
              <Button
                type="primary"
                htmlType="submit"
                long
                size="large"
                loading={loading}
              >
                立即注册
              </Button>
            </FormItem>

            <div className="text-center text-sm text-gray-600">
              已有账号？
              <a href="/worker/login" className="text-green-600 hover:text-green-700 ml-1">
                立即登录
              </a>
            </div>
          </Form>
        </div>
      </div>
    </div>
  );
}
