'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Form, Input, Button, Tabs, Message } from '@arco-design/web-react';
import { IconLock, IconPhone } from '@arco-design/web-react/icon';
import api from '@/lib/api';
import { useUserStore } from '@/store/userStore';

const FormItem = Form.Item;
const TabPane = Tabs.TabPane;

export default function WorkerLoginPage() {
  const router = useRouter();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('password');

  const handlePasswordLogin = async (values: any) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/login', {
        account: values.phone,
        password: values.password,
        user_type: 'worker',
      });

      // 保存 Token 和用户信息
      const { token, user_info } = response.data;
      localStorage.setItem('token', token);
      useUserStore.getState().setToken(token);
      useUserStore.getState().setUser(user_info);

      Message.success('登录成功');
      router.push('/worker/demands');
    } catch (error: any) {
      Message.error(error.response?.data?.message || '登录失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSmsLogin = async (values: any) => {
    setLoading(true);
    try {
      // 验证码登录功能待后端支持
      Message.info('验证码登录功能开发中，请使用密码登录');
    } catch (error: any) {
      Message.error(error.response?.data?.message || '登录失败');
    } finally {
      setLoading(false);
    }
  };

  const sendSmsCode = async () => {
    const phone = form.getFieldValue('phone');
    if (!phone) {
      Message.warning('请先输入手机号');
      return;
    }
    // Mock 验证码：123456
    Message.success('验证码已发送（Mock: 123456）');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">工人端登录</h1>
          <p className="text-gray-600 text-sm">欢迎使用用工薪酬系统</p>
        </div>

        <Tabs activeTab={activeTab} onChange={setActiveTab}>
          <TabPane key="password" title="密码登录">
            <Form
              form={form}
              layout="vertical"
              onSubmit={handlePasswordLogin}
              autoComplete="off"
            >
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
                label="密码"
                field="password"
                rules={[{ required: true, message: '请输入密码' }]}
              >
                <Input.Password
                  prefix={<IconLock />}
                  placeholder="请输入密码"
                  size="large"
                />
              </FormItem>

              <FormItem>
                <Button
                  type="primary"
                  htmlType="submit"
                  long
                  size="large"
                  loading={loading}
                >
                  登录
                </Button>
              </FormItem>
            </Form>
          </TabPane>

          <TabPane key="sms" title="验证码登录">
            <Form
              form={form}
              layout="vertical"
              onSubmit={handleSmsLogin}
              autoComplete="off"
            >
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
                label="验证码"
                field="code"
                rules={[{ required: true, message: '请输入验证码' }]}
              >
                <Input
                  placeholder="请输入验证码"
                  size="large"
                  suffix={
                    <Button type="text" onClick={sendSmsCode}>
                      发送验证码
                    </Button>
                  }
                />
              </FormItem>

              <FormItem>
                <Button
                  type="primary"
                  htmlType="submit"
                  long
                  size="large"
                  loading={loading}
                >
                  登录
                </Button>
              </FormItem>
            </Form>
          </TabPane>
        </Tabs>

        <div className="text-center text-sm text-gray-600 mt-4">
          还没有账号？
          <a
            href="/worker/register"
            className="text-green-600 hover:text-green-700 ml-1"
          >
            立即注册
          </a>
        </div>
      </div>
    </div>
  );
}
