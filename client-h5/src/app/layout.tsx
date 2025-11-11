import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import '@arco-design/web-react/dist/css/arco.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: '用工薪酬系统',
  description: '连接企业用工需求与工人就业机会的综合平台',
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
  },
  themeColor: '#0ea5e9',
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
