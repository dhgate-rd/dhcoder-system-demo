'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  Button,
  Avatar,
  Grid,
  Message,
  Divider,
  Tag,
} from '@arco-design/web-react';
import {
  IconRight,
  IconUser,
  IconIdcard,
  IconPhone,
  IconSettings,
  IconSafe,
  IconQuestionCircle,
  IconPoweroff,
  IconCheckCircle,
  IconEdit,
} from '@arco-design/web-react/icon';
import { useUserStore } from '@/store/userStore';
import { get } from '@/lib/api';

const { Row, Col } = Grid;

interface UserStats {
  total_orders: number;
  completed_orders: number;
  total_income: number;
  credit_score: number;
}

export default function WorkerProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useUserStore();
  const [stats, setStats] = useState<UserStats>({
    total_orders: 0,
    completed_orders: 0,
    total_income: 0,
    credit_score: 100,
  });
  const [loading, setLoading] = useState(false);

  // 加载用户统计数据
  const loadStats = async () => {
    try {
      // 这里应该调用实际的统计接口
      // const response = await api.get('/worker/stats');
      // setStats(response.data);
      
      // 模拟数据
      setStats({
        total_orders: 12,
        completed_orders: 10,
        total_income: 15600,
        credit_score: 98,
      });
    } catch (error: any) {
      console.error('加载统计数据失败', error);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/worker/login');
      return;
    }
    loadStats();
  }, [isAuthenticated]);

  // 退出登录
  const handleLogout = () => {
    logout();
    Message.success('已退出登录');
    router.push('/'); // 返回到角色选择页面
  };

  // 菜单项配置
  const menuSections = [
    {
      title: '我的服务',
      items: [
        {
          icon: <IconUser />,
          label: '我的订单',
          value: `${stats.completed_orders}/${stats.total_orders}`,
          path: '/worker/orders',
        },
        {
          icon: <IconUser />,
          label: '我的收入',
          value: `¥${stats.total_income.toFixed(2)}`,
          path: '/worker/income',
        },
      ],
    },
    {
      title: '账号设置',
      items: [
        {
          icon: <IconIdcard />,
          label: '实名认证',
          badge: user?.is_verified ? (
            <Tag color="green" icon={<IconCheckCircle />}>
              已认证
            </Tag>
          ) : (
            <Tag color="orange">未认证</Tag>
          ),
          path: '/worker/auth',
        },
        {
          icon: <IconEdit />,
          label: '个人资料',
          path: '/worker/profile/edit',
        },
        {
          icon: <IconSafe />,
          label: '账号安全',
          path: '/worker/profile/security',
        },
      ],
    },
    {
      title: '其他',
      items: [
        {
          icon: <IconSettings />,
          label: '系统设置',
          path: '/worker/settings',
        },
        {
          icon: <IconQuestionCircle />,
          label: '帮助与反馈',
          path: '/worker/help',
        },
      ],
    },
  ];

  // 渲染菜单项
  const renderMenuItem = (item: any) => (
    <div
      key={item.label}
      className="flex items-center justify-between py-4 px-4 active:bg-gray-50 cursor-pointer transition-colors"
      onClick={() => item.path && router.push(item.path)}
    >
      <div className="flex items-center flex-1">
        <span className="text-gray-600 text-xl mr-3">{item.icon}</span>
        <span className="text-gray-800 font-medium">{item.label}</span>
      </div>
      <div className="flex items-center">
        {item.value && (
          <span className="text-gray-600 text-sm mr-2">{item.value}</span>
        )}
        {item.badge && <span className="mr-2">{item.badge}</span>}
        <IconRight className="text-gray-400" />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* 用户信息卡片 */}
      <div className="bg-gradient-to-br from-green-500 to-emerald-600 text-white p-6">
        <div className="flex items-center mb-6">
          <Avatar size={70} style={{ backgroundColor: '#3370ff' }}>
            {user?.name?.[0] || '工'}
          </Avatar>
          <div className="ml-4 flex-1">
            <h2 className="text-2xl font-bold mb-1">
              {user?.name || '未登录'}
            </h2>
            <div className="flex items-center text-sm opacity-90">
              <IconPhone className="mr-1" />
              <span>{user?.phone || '请先登录'}</span>
            </div>
          </div>
          <Button
            type="text"
            icon={<IconEdit />}
            style={{ color: 'white' }}
            onClick={() => router.push('/worker/profile/edit')}
          />
        </div>

        {/* 统计信息 */}
        <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-xl p-4">
          <Row gutter={16}>
            <Col span={6}>
              <div className="text-center">
                <p className="text-2xl font-bold mb-1">
                  {stats.completed_orders}
                </p>
                <p className="text-xs opacity-90">已完成</p>
              </div>
            </Col>
            <Col span={6}>
              <div className="text-center">
                <p className="text-2xl font-bold mb-1">{stats.total_orders}</p>
                <p className="text-xs opacity-90">总订单</p>
              </div>
            </Col>
            <Col span={6}>
              <div className="text-center">
                <p className="text-2xl font-bold mb-1">
                  {stats.total_income}
                </p>
                <p className="text-xs opacity-90">总收入</p>
              </div>
            </Col>
            <Col span={6}>
              <div className="text-center">
                <p className="text-2xl font-bold mb-1">
                  {stats.credit_score}
                </p>
                <p className="text-xs opacity-90">信用分</p>
              </div>
            </Col>
          </Row>
        </div>
      </div>

      {/* 菜单列表 */}
      <div className="p-4 space-y-4">
        {menuSections.map((section, index) => (
          <Card key={index} bordered>
            <h3 className="text-sm font-semibold text-gray-600 px-4 py-2">
              {section.title}
            </h3>
            <Divider style={{ margin: '0' }} />
            {section.items.map((item, itemIndex) => (
              <div key={itemIndex}>
                {renderMenuItem(item)}
                {itemIndex < section.items.length - 1 && (
                  <Divider style={{ margin: '0 16px' }} />
                )}
              </div>
            ))}
          </Card>
        ))}

        {/* 退出登录按钮 */}
        <Button
          long
          size="large"
          type="outline"
          status="danger"
          icon={<IconPoweroff />}
          onClick={handleLogout}
        >
          退出登录
        </Button>
      </div>
    </div>
  );
}
