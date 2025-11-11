'use client';

import Link from 'next/link';
import { Button } from '@arco-design/web-react';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-cyan-50 p-6">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">用工薪酬系统</h1>
          <p className="text-gray-600">连接企业与工人的综合服务平台</p>
        </div>

        <div className="space-y-4">
          <div className="border-2 border-blue-100 rounded-xl p-6 hover:border-blue-300 transition-colors">
            <h2 className="text-xl font-semibold text-gray-800 mb-3">企业端</h2>
            <p className="text-gray-600 text-sm mb-4">发布用工需求，管理工人响应</p>
            <div className="flex gap-3">
              <Link href="/enterprise/login" className="flex-1">
                <Button type="primary" long>
                  登录
                </Button>
              </Link>
              <Link href="/enterprise/register" className="flex-1">
                <Button long>注册</Button>
              </Link>
            </div>
          </div>

          <div className="border-2 border-green-100 rounded-xl p-6 hover:border-green-300 transition-colors">
            <h2 className="text-xl font-semibold text-gray-800 mb-3">工人端</h2>
            <p className="text-gray-600 text-sm mb-4">查找工作机会，获取收入</p>
            <div className="flex gap-3">
              <Link href="/worker/login" className="flex-1">
                <Button type="primary" long>
                  登录
                </Button>
              </Link>
              <Link href="/worker/register" className="flex-1">
                <Button long>注册</Button>
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Version 1.0.0</p>
        </div>
      </div>
    </div>
  );
}
