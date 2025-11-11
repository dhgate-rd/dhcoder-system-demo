'use client';

import React, { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Layout, Menu, Avatar, Dropdown, Button, Badge, Tooltip } from '@arco-design/web-react';
import {
  IconDashboard,
  IconUser,
  IconUserGroup,
  IconFile,
  IconOrderedList,
  IconCalendar,
  IconBook,
  IconSettings,
  IconPoweroff,
  IconNotification,
  IconMenu,
} from '@arco-design/web-react/icon';
import { useAdminStore } from '@/store/adminStore';
import styles from './DashboardLayout.module.css';

const { Header, Sider, Content } = Layout;

interface DashboardLayoutProps {
  children: React.ReactNode;
}

/**
 * Dashboard布局组件
 */
const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { admin, logout } = useAdminStore();
  const [collapsed, setCollapsed] = useState(false);

  // 菜单项配置
  const menuItems = [
    {
      key: '/dashboard/dashboard',
      icon: <IconDashboard />,
      title: '数据概览',
    },
    {
      key: 'demands',
      icon: <IconFile />,
      title: '需求管理',
      children: [
        { key: '/dashboard/demands', title: '需求列表' },
      ],
    },
    {
      key: 'workers',
      icon: <IconUser />,
      title: '工人管理',
      children: [
        { key: '/dashboard/workers', title: '工人列表' },
      ],
    },
    {
      key: 'enterprises',
      icon: <IconUserGroup />,
      title: '企业管理',
      children: [
        { key: '/dashboard/enterprises', title: '企业列表' },
        { key: '/dashboard/enterprises/pending', title: '待审核企业' },
      ],
    },
    {
      key: 'orders',
      icon: <IconOrderedList />,
      title: '订单管理',
      children: [
        { key: '/dashboard/orders', title: '订单列表' },
        { key: '/dashboard/orders/history', title: '历史订单' },
      ],
    },
    {
      key: '/dashboard/settlement',
      icon: <IconCalendar />,
      title: '结算管理',
    },
    {
      key: '/dashboard/invoices',
      icon: <IconBook />,
      title: '发票管理',
    },
    {
      key: 'statistics',
      icon: <IconCalendar />,
      title: '数据统计',
      children: [
        { key: '/dashboard/statistics/demands', title: '需求统计' },
        { key: '/dashboard/statistics/demand-responses', title: '需求响应统计' },
      ],
    },
    {
      key: 'reports',
      icon: <IconBook />,
      title: '报表导出',
      children: [
        { key: '/dashboard/reports/worker-salary', title: '工人薪酬报表' },
        { key: '/dashboard/reports/finance', title: '财务报表' },
      ],
    },
    {
      key: '/dashboard/settings',
      icon: <IconSettings />,
      title: '系统设置',
    },
  ];

  // 菜单点击处理
  const handleMenuClick = (key: string) => {
    router.push(key);
  };

  // 退出登录
  const handleLogout = () => {
    logout();
    router.push('/auth/login');
  };

  // 用户下拉菜单
  const userDroplist = (
    <Menu onClickMenuItem={handleLogout}>
      <Menu.Item key="logout">
        <IconPoweroff style={{ marginRight: 8 }} />
        退出登录
      </Menu.Item>
    </Menu>
  );

  // 渲染菜单项
  const renderMenuItems = (items: typeof menuItems) => {
    return items.map((item) => {
      if (item.children) {
        return (
          <Menu.SubMenu 
            key={item.key} 
            title={
              collapsed ? (
                <Tooltip content={item.title} position="right">
                  <span>{item.icon}</span>
                </Tooltip>
              ) : (
                <>
                  {item.icon}
                  <span style={{ marginLeft: 8 }}>{item.title}</span>
                </>
              )
            } 
            _key={item.key}
          >
            {item.children.map((child) => (
              <Menu.Item key={child.key}>{child.title}</Menu.Item>
            ))}
          </Menu.SubMenu>
        );
      }
      
      const menuContent = (
        <>
          {item.icon}
          {!collapsed && <span style={{ marginLeft: 8 }}>{item.title}</span>}
        </>
      );
      
      return (
        <Menu.Item key={item.key}>
          {collapsed ? (
            <Tooltip content={item.title} position="right">
              {menuContent}
            </Tooltip>
          ) : (
            menuContent
          )}
        </Menu.Item>
      );
    });
  };

  return (
    <Layout className={styles.layout}>
      <Sider
        className={styles.sider}
        collapsed={collapsed}
        onCollapse={setCollapsed}
        collapsible
        trigger={null}
        breakpoint="lg"
      >
        <div className={styles.logo}>
          {!collapsed ? (
            <h2>用工薪酬系统</h2>
          ) : (
            <h2>UES</h2>
          )}
        </div>
        <Menu
          className={styles.menu}
          selectedKeys={[pathname]}
          onClickMenuItem={handleMenuClick}
          mode="vertical"
          collapse={collapsed}
        >
          {renderMenuItems(menuItems)}
        </Menu>
      </Sider>

      <Layout>
        <Header className={styles.header}>
          <div className={styles.headerLeft}>
            <Button
              type="text"
              icon={<IconMenu />}
              onClick={() => setCollapsed(!collapsed)}
              className={styles.trigger}
            />
          </div>
          <div className={styles.headerRight}>
            <Badge count={5} dot>
              <Button type="text" icon={<IconNotification />} />
            </Badge>
            <Dropdown droplist={userDroplist} position="br">
              <div className={styles.userInfo}>
                <Avatar size={32} style={{ backgroundColor: '#4A90E2' }}>
                  {admin?.name?.charAt(0) || 'A'}
                </Avatar>
                <span className={styles.username}>{admin?.name || '管理员'}</span>
              </div>
            </Dropdown>
          </div>
        </Header>

        <Content className={styles.content}>
          <div className={styles.contentInner}>{children}</div>
        </Content>
      </Layout>
    </Layout>
  );
};

export { DashboardLayout };
export default DashboardLayout;
