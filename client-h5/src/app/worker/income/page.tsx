'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  Button,
  Tag,
  Spin,
  Message,
  DatePicker,
  Select,
} from '@arco-design/web-react';
import {
  IconCalendar,
  IconDown,
  IconUp,
  IconClockCircle,
} from '@arco-design/web-react/icon';
import { get } from '@/lib/api';

const { RangePicker } = DatePicker;
const Option = Select.Option;

interface IncomeRecord {
  id: string;
  order_id: string;
  demand_title: string;
  type: 'income' | 'withdraw' | 'refund';
  amount: number;
  status: 'pending' | 'completed' | 'failed';
  created_at: string;
  completed_at?: string;
}

interface IncomeSummary {
  total_income: number;
  this_month_income: number;
  pending_income: number;
  available_balance: number;
}

export default function WorkerIncomePage() {
  const router = useRouter();
  const [summary, setSummary] = useState<IncomeSummary>({
    total_income: 0,
    this_month_income: 0,
    pending_income: 0,
    available_balance: 0,
  });
  const [records, setRecords] = useState<IncomeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState({
    type: '',
    date_range: [] as string[],
  });

  // 加载收入概览
  const loadSummary = async () => {
    try {
      // 获取账户信息
      const response = await get('/accounts', {
        params: { user_type: 'worker' },
      });
      
      // 从账户信息中获取数据
      setSummary({
        total_income: response.data?.balance || 0,
        this_month_income: 0, // 需要额外的接口支持
        pending_income: response.data?.frozen_balance || 0,
        available_balance: response.data?.balance || 0,
      });
    } catch (error: any) {
      console.error('加载概览失败', error);
      Message.error(error.response?.data?.message || '加载失败');
    }
  };

  // 加载收入记录
  const loadRecords = async () => {
    setLoading(true);
    try {
      const response = await get('/payments', {
        params: {
          user_type: 'worker',
          flow_type: filter.type ? (filter.type === 'income' ? 4 : 5) : undefined,
          page: 1,
          limit: 20,
        },
      });
      setRecords(response.data?.items || []);
    } catch (error: any) {
      console.error('加载记录失败', error);
      Message.error(error.response?.data?.message || '加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSummary();
    loadRecords();
  }, [filter]);

  // 提现
  const handleWithdraw = () => {
    router.push('/worker/income/withdraw');
  };

  // 类型标签
  const getTypeTag = (type: string) => {
    const typeMap: Record<string, { text: string; icon: any; color: string }> = {
      income: { text: '收入', icon: <IconUp />, color: 'green' },
      withdraw: { text: '提现', icon: <IconDown />, color: 'orange' },
      refund: { text: '退款', icon: <IconDown />, color: 'red' },
    };
    const config = typeMap[type];
    return (
      <div className="flex items-center">
        {config.icon}
        <span className={`ml-1 text-${config.color}-600`}>{config.text}</span>
      </div>
    );
  };

  // 状态标签
  const getStatusTag = (status: string) => {
    const statusMap: Record<string, { text: string; color: string }> = {
      pending: { text: '处理中', color: 'orange' },
      completed: { text: '已完成', color: 'green' },
      failed: { text: '失败', color: 'red' },
    };
    const config = statusMap[status];
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  // 收入记录卡片
  const RecordCard = ({ record }: { record: IncomeRecord }) => (
    <Card className="mb-3" bordered>
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            {getTypeTag(record.type)}
            {getStatusTag(record.status)}
          </div>
          
          <h4 className="font-semibold text-gray-800 mb-1">
            {record.demand_title || '提现'}
          </h4>
          
          <div className="text-sm text-gray-600 space-y-1">
            <div className="flex items-center">
              <IconClockCircle className="mr-1" />
              <span>{record.created_at}</span>
            </div>
            {record.completed_at && (
              <div className="text-xs text-gray-500">
                完成时间：{record.completed_at}
              </div>
            )}
          </div>
        </div>

        <div className="text-right">
          <p
            className={`text-2xl font-bold ${
              record.type === 'income'
                ? 'text-green-600'
                : 'text-orange-600'
            }`}
          >
            {record.type === 'income' ? '+' : '-'}¥{record.amount.toFixed(2)}
          </p>
        </div>
      </div>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* 头部 */}
      <div className="bg-gradient-to-br from-green-500 to-emerald-600 text-white p-6">
        <h1 className="text-xl font-bold mb-6">我的收入</h1>

        {/* 收入概览 */}
        <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-xl p-4 mb-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm opacity-90 mb-1">累计收入</p>
              <p className="text-3xl font-bold">
                ¥{summary.total_income.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-sm opacity-90 mb-1">本月收入</p>
              <p className="text-3xl font-bold">
                ¥{summary.this_month_income.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-3">
            <p className="text-sm opacity-90 mb-1">待结算</p>
            <p className="text-xl font-bold">
              ¥{summary.pending_income.toFixed(2)}
            </p>
          </div>
          <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-3">
            <p className="text-sm opacity-90 mb-1">可提现</p>
            <p className="text-xl font-bold">
              ¥{summary.available_balance.toFixed(2)}
            </p>
          </div>
        </div>

        <Button
          type="primary"
          long
          size="large"
          onClick={handleWithdraw}
          className="mt-4"
          style={{ backgroundColor: 'white', color: '#10b981' }}
        >
          提现
        </Button>
      </div>

      {/* 筛选区域 */}
      <div className="bg-white p-4 border-b">
        <div className="grid grid-cols-2 gap-3">
          <Select
            placeholder="全部类型"
            value={filter.type}
            onChange={(value) => setFilter({ ...filter, type: value })}
            allowClear
          >
            <Option value="">全部类型</Option>
            <Option value="income">收入</Option>
            <Option value="withdraw">提现</Option>
          </Select>

          <DatePicker
            placeholder="选择日期"
            onChange={(value) => {
              setFilter({ ...filter, date_range: value ? [value] : [] });
            }}
            style={{ width: '100%' }}
          />
        </div>
      </div>

      {/* 收入记录列表 */}
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">收入明细</h3>

        <Spin loading={loading} style={{ display: 'block' }}>
          {records.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">暂无收入记录</p>
            </div>
          ) : (
            <div className="space-y-3">
              {records.map((record) => (
                <RecordCard key={record.id} record={record} />
              ))}
            </div>
          )}
        </Spin>
      </div>
    </div>
  );
}
