'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  Button,
  Tag,
  Spin,
  Message,
  Divider,
} from '@arco-design/web-react';
import {
  IconDown,
  IconUp,
  IconClockCircle,
  IconCalendar,
  IconPoweroff,
} from '@arco-design/web-react/icon';
import { useUserStore } from '@/store/userStore';
import api from '@/lib/api';

interface AccountSummary {
  balance: number;
  frozen_balance: number;
  total_spent: number;
  this_month_spent: number;
}

interface Transaction {
  id: string;
  type: 'recharge' | 'payment' | 'refund' | 'freeze' | 'unfreeze';
  amount: number;
  balance_after: number;
  related_order_id?: string;
  description: string;
  created_at: string;
}

export default function EnterpriseAccountPage() {
  const router = useRouter();
  const { logout } = useUserStore();
  const [summary, setSummary] = useState<AccountSummary>({
    balance: 0,
    frozen_balance: 0,
    total_spent: 0,
    this_month_spent: 0,
  });
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);

  // 加载账户概览
  const loadSummary = async () => {
    try {
      const response = await api.get('/accounts');
      // API 直接返回数据对象
      console.log('账户概览数据:', response);
      setSummary(response);
    } catch (error) {
      console.error('加载账户概览失败:', error);
      Message.error('加载失败');
    }
  };

  // 加载交易记录
  const loadTransactions = async () => {
    setLoading(true);
    try {
      const response = await api.get('/accounts/transactions', {
        params: { page: 1, page_size: 20 },
      });
      // API 直接返回数组数据
      console.log('交易记录数据:', response);
      const transactionData = Array.isArray(response) ? response : [];
      setTransactions(transactionData);
    } catch (error) {
      console.error('加载交易记录失败:', error);
      Message.error('加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSummary();
    loadTransactions();
  }, []);

  // 充值
  const handleRecharge = () => {
    router.push('/enterprise/account/recharge');
  };

  // 退出登录
  const handleLogout = () => {
    logout();
    Message.success('已退出登录');
    router.push('/'); // 返回到角色选择页面
  };

  // 类型标签
  const getTypeTag = (type: string) => {
    const typeMap: Record<string, { text: string; icon: any; color: string }> = {
      recharge: { text: '充值', icon: <IconUp />, color: 'green' },
      payment: { text: '支付', icon: <IconDown />, color: 'orange' },
      refund: { text: '退款', icon: <IconUp />, color: 'blue' },
      freeze: { text: '冻结', icon: <IconDown />, color: 'gray' },
      unfreeze: { text: '解冻', icon: <IconUp />, color: 'cyan' },
    };
    const config = typeMap[type];
    return (
      <div className="flex items-center">
        {config.icon}
        <span className={`ml-1 text-${config.color}-600`}>{config.text}</span>
      </div>
    );
  };

  // 交易记录卡片
  const TransactionCard = ({ transaction }: { transaction: Transaction }) => (
    <Card className="mb-3" bordered>
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            {getTypeTag(transaction.type)}
          </div>
          
          <p className="text-gray-800 mb-1">{transaction.description}</p>
          
          <div className="text-sm text-gray-600 space-y-1">
            <div className="flex items-center">
              <IconClockCircle className="mr-1" />
              <span>{transaction.created_at}</span>
            </div>
            <div className="text-xs text-gray-500">
              余额：¥{transaction.balance_after.toFixed(2)}
            </div>
          </div>
        </div>

        <div className="text-right">
          <p
            className={`text-2xl font-bold ${
              transaction.type === 'recharge' || transaction.type === 'refund' || transaction.type === 'unfreeze'
                ? 'text-green-600'
                : 'text-orange-600'
            }`}
          >
            {transaction.type === 'recharge' || transaction.type === 'refund' || transaction.type === 'unfreeze' ? '+' : '-'}
            ¥{transaction.amount.toFixed(2)}
          </p>
        </div>
      </div>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 头部 */}
      <div className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white p-6">
        <h1 className="text-xl font-bold mb-6">企业账户</h1>

        {/* 账户概览 */}
        <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-xl p-4 mb-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm opacity-90 mb-1">账户余额</p>
              <p className="text-3xl font-bold">
                ¥{summary.balance.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-sm opacity-90 mb-1">冻结金额</p>
              <p className="text-3xl font-bold">
                ¥{summary.frozen_balance.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-3">
            <p className="text-sm opacity-90 mb-1">累计支出</p>
            <p className="text-xl font-bold">
              ¥{summary.total_spent.toFixed(2)}
            </p>
          </div>
          <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-3">
            <p className="text-sm opacity-90 mb-1">本月支出</p>
            <p className="text-xl font-bold">
              ¥{summary.this_month_spent.toFixed(2)}
            </p>
          </div>
        </div>

        <Button
          type="primary"
          long
          size="large"
          onClick={handleRecharge}
          className="mt-4"
          style={{ backgroundColor: 'white', color: '#3b82f6' }}
        >
          充值
        </Button>
      </div>

      {/* 账户说明 */}
      <div className="p-4">
        <Card>
          <h3 className="font-semibold text-gray-800 mb-3">账户说明</h3>
          <div className="space-y-2 text-sm text-gray-600">
            <p>• 账户余额：可用于支付工人薪酬</p>
            <p>• 冻结金额：订单确认后自动冻结，完成后解冻支付</p>
            <p>• 支持支付宝、微信、银行卡充值</p>
            <p>• 充值金额实时到账</p>
          </div>
        </Card>
      </div>

      {/* 交易记录 */}
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">交易明细</h3>

        <Spin loading={loading} style={{ display: 'block' }}>
          {transactions.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">暂无交易记录</p>
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((transaction) => (
                <TransactionCard key={transaction.id} transaction={transaction} />
              ))}
            </div>
          )}
        </Spin>
      </div>

      {/* 退出登录按钮 */}
      <div className="p-4">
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
