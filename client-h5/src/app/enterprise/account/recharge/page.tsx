'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  Button,
  Input,
  Radio,
  Message,
  Divider,
} from '@arco-design/web-react';
import {
  IconLeft,
  IconAlipayCircle,
  IconWechat,
} from '@arco-design/web-react/icon';

const RadioGroup = Radio.Group;

// 快捷充值金额
const QUICK_AMOUNTS = [1000, 2000, 5000, 10000, 20000, 50000];

export default function RechargeePage() {
  const router = useRouter();
  const [amount, setAmount] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<string>('alipay');
  const [loading, setLoading] = useState(false);

  // 选择快捷金额
  const handleQuickSelect = (value: number) => {
    setAmount(value.toString());
  };

  // 提交充值
  const handleSubmit = async () => {
    const amountNum = parseFloat(amount);

    if (!amount || amountNum <= 0) {
      Message.error('请输入有效的充值金额');
      return;
    }

    if (amountNum < 100) {
      Message.error('充值金额不能小于 100 元');
      return;
    }

    if (amountNum > 100000) {
      Message.error('单笔充值金额不能超过 10 万元');
      return;
    }

    setLoading(true);

    // 模拟支付流程
    setTimeout(() => {
      setLoading(false);
      Message.success('充值成功！');
      router.back();
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 头部 */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="flex items-center px-4 py-4">
          <Button
            type="text"
            icon={<IconLeft />}
            onClick={() => router.back()}
            className="mr-2"
          />
          <h1 className="text-lg font-semibold">账户充值</h1>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* 充值金额 */}
        <Card title="充值金额">
          <div className="mb-4">
            <Input
              size="large"
              placeholder="请输入充值金额"
              value={amount}
              onChange={setAmount}
              prefix="¥"
              suffix="元"
              style={{ fontSize: '24px', fontWeight: 'bold' }}
            />
          </div>

          <div className="mb-2 text-sm text-gray-600">快捷选择</div>
          <div className="grid grid-cols-3 gap-3">
            {QUICK_AMOUNTS.map((value) => (
              <Button
                key={value}
                size="large"
                onClick={() => handleQuickSelect(value)}
                type={amount === value.toString() ? 'primary' : 'outline'}
              >
                ¥{value}
              </Button>
            ))}
          </div>

          <Divider />

          <div className="text-sm text-gray-500">
            <p>• 充值金额最低 100 元，最高 10 万元</p>
            <p>• 充值金额实时到账</p>
            <p>• 不收取任何手续费</p>
          </div>
        </Card>

        {/* 支付方式 */}
        <Card title="支付方式">
          <RadioGroup
            value={paymentMethod}
            onChange={setPaymentMethod}
            direction="vertical"
            style={{ width: '100%' }}
          >
            <Radio value="alipay">
              <div className="flex items-center justify-between w-full py-2">
                <div className="flex items-center">
                  <IconAlipayCircle style={{ fontSize: 24, color: '#1677FF' }} />
                  <span className="ml-2 text-base">支付宝</span>
                </div>
                <span className="text-sm text-gray-500">推荐</span>
              </div>
            </Radio>

            <Radio value="wechat">
              <div className="flex items-center justify-between w-full py-2">
                <div className="flex items-center">
                  <IconWechat style={{ fontSize: 24, color: '#07C160' }} />
                  <span className="ml-2 text-base">微信支付</span>
                </div>
              </div>
            </Radio>

            <Radio value="bank">
              <div className="flex items-center justify-between w-full py-2">
                <div className="flex items-center">
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      backgroundColor: '#FF6B00',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 12,
                      color: 'white',
                    }}
                  >
                    银
                  </div>
                  <span className="ml-2 text-base">银行卡</span>
                </div>
              </div>
            </Radio>
          </RadioGroup>
        </Card>

        {/* 充值说明 */}
        <Card title="充值说明">
          <div className="space-y-2 text-sm text-gray-600">
            <p>1. 充值金额将实时到达您的账户</p>
            <p>2. 充值后可用于支付工人薪酬及平台服务费</p>
            <p>3. 账户余额可随时提现到绑定银行卡</p>
            <p>4. 如有问题，请联系客服：400-888-8888</p>
          </div>
        </Card>
      </div>

      {/* 底部提交按钮 */}
      <div className="fixed bottom-0 left-0 right-0 bg-white shadow-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-gray-600">充值金额</span>
          <span className="text-2xl font-bold text-blue-600">
            ¥{amount || '0.00'}
          </span>
        </div>
        <Button
          type="primary"
          long
          size="large"
          onClick={handleSubmit}
          loading={loading}
          disabled={!amount || parseFloat(amount) <= 0}
        >
          {loading ? '处理中...' : '确认充值'}
        </Button>
      </div>
    </div>
  );
}
