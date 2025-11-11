'use client';

import { usePathname, useRouter } from 'next/navigation';
import {
  IconHome,
  IconFile,
  IconUser,
  IconApps,
} from '@arco-design/web-react/icon';

interface NavItem {
  key: string;
  label: string;
  icon: React.ReactNode;
  path: string;
}

const navItems: NavItem[] = [
  {
    key: 'demands',
    label: '找工作',
    icon: <IconHome />,
    path: '/worker/demands',
  },
  {
    key: 'orders',
    label: '我的订单',
    icon: <IconFile />,
    path: '/worker/orders',
  },
  {
    key: 'income',
    label: '我的收入',
    icon: <IconApps />,
    path: '/worker/income',
  },
  {
    key: 'profile',
    label: '我的',
    icon: <IconUser />,
    path: '/worker/profile',
  },
];

/**
 * 工人端底部导航组件
 */
export default function WorkerBottomNav() {
  const pathname = usePathname();
  const router = useRouter();

  // 判断是否为当前激活路径
  const isActive = (path: string) => {
    // 精确匹配或前缀匹配
    return pathname === path || pathname.startsWith(path + '/');
  };

  // 处理导航点击
  const handleNavClick = (path: string) => {
    router.push(path);
  };

  // 不显示底部导航的页面（详情页、响应页等）
  const hideNavPaths = [
    '/worker/demands/[id]',
    '/worker/orders/[id]',
    '/worker/login',
    '/worker/register',
    '/worker/auth',
  ];

  // 检查是否应该隐藏导航
  const shouldHide = hideNavPaths.some(
    (hidePath) =>
      pathname.includes('/submit') ||
      pathname.includes('/response') ||
      pathname.includes('/evaluate') ||
      (hidePath.includes('[id]') && pathname.match(/\/\d+$/))
  );

  if (shouldHide) {
    return null;
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 safe-area-bottom">
      <div className="grid grid-cols-4 h-16">
        {navItems.map((item) => {
          const active = isActive(item.path);
          return (
            <button
              key={item.key}
              onClick={() => handleNavClick(item.path)}
              className={`flex flex-col items-center justify-center transition-colors ${
                active
                  ? 'text-green-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <span className="text-2xl mb-1">{item.icon}</span>
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
