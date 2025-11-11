'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Spin } from '@arco-design/web-react';
import { useAdminStore } from '@/store/adminStore';

/**
 * 首页 - 根据登录状态自动重定向
 */
export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated } = useAdminStore();

  useEffect(() => {
    // 检查登录状态
    if (isAuthenticated()) {
      // 已登录，跳转到 Dashboard
      router.push('/dashboard/dashboard');
    } else {
      // 未登录，跳转到登录页
      router.push('/auth/login');
    }
  }, [router, isAuthenticated]);

  // 显示加载状态
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        flexDirection: 'column',
        gap: '16px',
      }}
    >
      <Spin size={40} />
      <p style={{ color: '#86909c' }}>正在加载...</p>
    </div>
  );
}
