'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Form, Input, Button, Checkbox, Message } from '@arco-design/web-react';
import { IconLock, IconUser } from '@arco-design/web-react/icon';
import api from '@/lib/api';
import { useUserStore } from '@/store/userStore';

const FormItem = Form.Item;

export default function EnterpriseLoginPage() {
  const router = useRouter();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values: any) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/login', {
        account: values.tax_number,
        password: values.password,
        user_type: 'enterprise',
        remember: values.remember || false,
      });

      const { token, user } = response.data;

      // 保存用户信息和token
      useUserStore.getState().setUser(user);
      useUserStore.getState().setToken(token);

      Message.success('登录成功');
      
      // 跳转到需求列表
      setTimeout(() => {
        router.push('/enterprise/demands');
      }, 500);
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || '登录失败，请检查账号密码';
      Message.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">企业端登录</h1>
          <p className="text-gray-600 text-sm">欢迎使用用工薪酬系统</p>
        </div>

        <Form
          form={form}
          layout="vertical"
          onSubmit={handleSubmit}
          autoComplete="off"
        >
          <FormItem
            label="企业税号"
            field="tax_number"
            rules={[{ required: true, message: '请输入企业税号' }]}
          >
            <Input
              prefix={<IconUser />}
              placeholder="请输入统一社会信用代码"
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
            <div className="flex justify-between items-center">
              <Checkbox>记住密码（7天）</Checkbox>
              <a href="#" className="text-sm text-blue-600 hover:text-blue-700">
                忘记密码？
              </a>
            </div>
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

          <div className="text-center text-sm text-gray-600">
            还没有账号？
            <a
              href="/enterprise/register"
              className="text-blue-600 hover:text-blue-700 ml-1"
            >
              立即注册
            </a>
          </div>
        </Form>
      </div>
    </div>
  );
}
