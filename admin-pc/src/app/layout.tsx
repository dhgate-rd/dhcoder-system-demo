import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import '@arco-design/web-react/dist/css/arco.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: '用工薪酬系统 - 管理端',
  description: '用工薪酬系统后台管理平台',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className={inter.className}>
        <div id="root">{children}</div>
      </body>
    </html>
  );
}
