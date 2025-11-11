'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';

export default function EnterpriseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // 登录和注册页面不显示底部导航
  const hideNav =
    pathname?.includes('/login') || pathname?.includes('/register');

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      {children}

      {!hideNav && (
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
          <div className="flex justify-around items-center h-16 max-w-screen-md mx-auto">
            {/* 需求 */}
            <Link
              href="/enterprise/demands"
              className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
                pathname === '/enterprise/demands' ||
                pathname?.startsWith('/enterprise/demands/')
                  ? 'text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <svg
                className="w-6 h-6 mb-1"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" />
              </svg>
              <span className="text-xs">需求</span>
            </Link>

            {/* 订单 */}
            <Link
              href="/enterprise/orders"
              className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
                pathname === '/enterprise/orders' ||
                pathname?.startsWith('/enterprise/orders/')
                  ? 'text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <svg
                className="w-6 h-6 mb-1"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z" />
              </svg>
              <span className="text-xs">订单</span>
            </Link>

            {/* 报表 */}
            <Link
              href="/enterprise/reports"
              className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
                pathname === '/enterprise/reports'
                  ? 'text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <svg
                className="w-6 h-6 mb-1"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z" />
              </svg>
              <span className="text-xs">报表</span>
            </Link>

            {/* 我的 */}
            <Link
              href="/enterprise/account"
              className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
                pathname === '/enterprise/account' ||
                pathname?.startsWith('/enterprise/profile') ||
                pathname?.startsWith('/enterprise/settings')
                  ? 'text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <svg
                className="w-6 h-6 mb-1"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z" />
              </svg>
              <span className="text-xs">我的</span>
            </Link>
          </div>
        </nav>
      )}
    </div>
  );
}
