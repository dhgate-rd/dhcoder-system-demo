/**
 * 系统设置模块 Mock 数据
 */

import type {
  BasicSettings,
  PaymentSettings,
  TaxSettings,
  NotificationSettings,
  SecuritySettings,
  OperationLog,
} from '@/types';

/**
 * 基础设置 Mock 数据
 */
export const mockBasicSettings: BasicSettings = {
  platformName: '用工薪酬系统',
  platformLogo: '/images/logo.png',
  contactPhone: '400-123-4567',
  contactEmail: 'contact@example.com',
  serviceFeeRate: 5.0,
  minRechargeAmount: 100,
  autoConfirmDays: 7,
};

/**
 * 支付设置 Mock 数据
 */
export const mockPaymentSettings: PaymentSettings = {
  alipayEnabled: true,
  alipayAppId: '2021000000000000',
  wechatEnabled: true,
  wechatMchId: '1234567890',
  bankTransferEnabled: true,
  settlementCycle: 3,
};

/**
 * 税务设置 Mock 数据
 */
export const mockTaxSettings: TaxSettings = {
  taxEnabled: true,
  taxThreshold: 5000,
  specialDeductions: [
    {
      type: 'child_education',
      name: '子女教育',
      amount: 1000,
      enabled: true,
    },
    {
      type: 'continuing_education',
      name: '继续教育',
      amount: 400,
      enabled: true,
    },
    {
      type: 'housing_loan',
      name: '住房贷款利息',
      amount: 1000,
      enabled: true,
    },
    {
      type: 'housing_rent',
      name: '住房租金',
      amount: 1500,
      enabled: false,
    },
    {
      type: 'elderly_care',
      name: '赡养老人',
      amount: 2000,
      enabled: true,
    },
  ],
  taxReportingEnabled: true,
};

/**
 * 通知设置 Mock 数据
 */
export const mockNotificationSettings: NotificationSettings = {
  smsEnabled: true,
  smsProvider: 'aliyun',
  emailEnabled: true,
  emailHost: 'smtp.example.com',
  pushEnabled: true,
  notificationRules: [
    {
      event: 'user_register',
      name: '用户注册',
      channels: ['sms', 'email'],
      enabled: true,
    },
    {
      event: 'demand_published',
      name: '需求发布',
      channels: ['push', 'site'],
      enabled: true,
    },
    {
      event: 'order_completed',
      name: '订单完成',
      channels: ['sms', 'push', 'site'],
      enabled: true,
    },
    {
      event: 'payment_received',
      name: '收到付款',
      channels: ['sms', 'site'],
      enabled: true,
    },
  ],
};

/**
 * 安全设置 Mock 数据
 */
export const mockSecuritySettings: SecuritySettings = {
  passwordMinLength: 8,
  passwordRequireSpecial: true,
  loginMaxAttempts: 3,
  lockoutDuration: 30,
  sessionTimeout: 120,
  twoFactorEnabled: false,
  ipWhitelist: ['192.168.1.1', '192.168.1.100'],
};

/**
 * 生成操作日志数据
 */
export function generateOperationLogs(count: number = 20): OperationLog[] {
  const actions = ['创建', '更新', '删除', '查询', '导出', '审核', '结算'];
  const modules = ['需求管理', '订单管理', '工人管理', '企业管理', '系统设置', '报表'];
  const logs: OperationLog[] = [];

  for (let i = 1; i <= count; i++) {
    const action = actions[Math.floor(Math.random() * actions.length)];
    const module = modules[Math.floor(Math.random() * modules.length)];
    const date = new Date();
    date.setHours(date.getHours() - i);

    logs.push({
      id: i,
      adminId: Math.floor(Math.random() * 5) + 1,
      adminName: `管理员${Math.floor(Math.random() * 5) + 1}`,
      action,
      module,
      description: `${action}了${module}中的数据`,
      ip: `192.168.1.${Math.floor(Math.random() * 255)}`,
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
      createdAt: date.toISOString(),
    });
  }

  return logs;
}

/**
 * 基础设置 Mock API
 */
export const basicSettingsMock = {
  url: '/api/settings/basic',
  methods: {
    GET: () => ({
      code: 0,
      message: 'Success',
      data: mockBasicSettings,
    }),
    POST: (data: BasicSettings) => ({
      code: 0,
      message: '基础设置保存成功',
      data: null,
    }),
  },
};

/**
 * 支付设置 Mock API
 */
export const paymentSettingsMock = {
  url: '/api/settings/payment',
  methods: {
    GET: () => ({
      code: 0,
      message: 'Success',
      data: mockPaymentSettings,
    }),
    POST: (data: PaymentSettings) => ({
      code: 0,
      message: '支付设置保存成功',
      data: null,
    }),
  },
};

/**
 * 税务设置 Mock API
 */
export const taxSettingsMock = {
  url: '/api/settings/tax',
  methods: {
    GET: () => ({
      code: 0,
      message: 'Success',
      data: mockTaxSettings,
    }),
    POST: (data: TaxSettings) => ({
      code: 0,
      message: '税务设置保存成功',
      data: null,
    }),
  },
};

/**
 * 通知设置 Mock API
 */
export const notificationSettingsMock = {
  url: '/api/settings/notification',
  methods: {
    GET: () => ({
      code: 0,
      message: 'Success',
      data: mockNotificationSettings,
    }),
    POST: (data: NotificationSettings) => ({
      code: 0,
      message: '通知设置保存成功',
      data: null,
    }),
  },
};

/**
 * 安全设置 Mock API
 */
export const securitySettingsMock = {
  url: '/api/settings/security',
  methods: {
    GET: () => ({
      code: 0,
      message: 'Success',
      data: mockSecuritySettings,
    }),
    POST: (data: SecuritySettings) => ({
      code: 0,
      message: '安全设置保存成功',
      data: null,
    }),
  },
};

/**
 * 操作日志 Mock API
 */
export const operationLogsMock = {
  url: '/api/settings/logs',
  method: 'GET',
  response: (params: any) => {
    const { page = 1, limit = 10 } = params;
    const allLogs = generateOperationLogs(50);
    const start = (page - 1) * limit;
    const end = start + limit;

    return {
      code: 0,
      message: 'Success',
      data: {
        items: allLogs.slice(start, end),
        total: allLogs.length,
        page,
        limit,
      },
    };
  },
};
