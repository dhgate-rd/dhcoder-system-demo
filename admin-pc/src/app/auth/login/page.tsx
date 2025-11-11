'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Form, Input, Button, Checkbox, Message } from '@arco-design/web-react';
import { IconLock, IconUser } from '@arco-design/web-react/icon';
import { useAdminStore } from '@/store/adminStore';
import { post } from '@/lib/api';
import type { LoginForm, ApiResponse, Admin } from '@/types';
import styles from './login.module.css';

const FormItem = Form.Item;

export default function AdminLoginPage() {
  const router = useRouter();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const { setAdmin, setToken } = useAdminStore();

  const handleSubmit = async (values: LoginForm) => {
    setLoading(true);
    try {
      const response = await post<{ admin_info: any; token: string; refresh_token: string }>(
        '/auth/login',
        {
          account: values.username,
          password: values.password,
          userType: 'admin',
        }
      );

      if (response.code === 0 && response.data) {
        // 保存管理员信息和token
        const adminInfo = {
          id: response.data.admin_info.admin_id,
          username: response.data.admin_info.account,
          name: response.data.admin_info.name,
          role: response.data.admin_info.role,
        } as Admin;
        setAdmin(adminInfo);
        setToken(response.data.token);

        // 保存记住密码
        if (values.remember) {
          localStorage.setItem('remember_admin', 'true');
        }

        Message.success('登录成功');
        router.push('/dashboard/dashboard');
      } else {
        Message.error(response.message || '登录失败');
      }
    } catch (error: any) {
      console.error('登录错误:', error);
      Message.error(error.response?.data?.message || '登录失败，请检查账号密码');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.loginContainer}>
      <div className={styles.loginBox}>
        <div className={styles.loginHeader}>
          <h1>用工薪酬系统</h1>
          <p>管理端后台</p>
        </div>

        <Form
          form={form}
          layout="vertical"
          onSubmit={handleSubmit}
          autoComplete="off"
          size="large"
        >
          <FormItem
            label="账号"
            field="username"
            rules={[{ required: true, message: '请输入管理员账号' }]}
          >
            <Input prefix={<IconUser />} placeholder="请输入管理员账号" />
          </FormItem>

          <FormItem
            label="密码"
            field="password"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password prefix={<IconLock />} placeholder="请输入密码" />
          </FormItem>

          <FormItem>
            <div className={styles.loginOptions}>
              <Checkbox>记住密码</Checkbox>
              <a href="#" className={styles.forgotPassword}>
                忘记密码？
              </a>
            </div>
          </FormItem>

          <FormItem>
            <Button type="primary" htmlType="submit" long loading={loading}>
              登录
            </Button>
          </FormItem>
        </Form>

        <div className={styles.loginFooter}>
          <p>© 2024 用工薪酬系统. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}
