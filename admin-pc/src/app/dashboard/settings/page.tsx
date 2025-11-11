'use client';

import React, { useState, useEffect } from 'react';
import {
  Card,
  Tabs,
  Form,
  Input,
  InputNumber,
  Switch,
  Button,
  Message,
  Space,
  Select,
  Upload,
  Table,
  Tag,
  Modal,
  Radio,
} from '@arco-design/web-react';
import {
  IconSave,
  IconRefresh,
  IconUpload,
  IconSettings,
} from '@arco-design/web-react/icon';
import type {
  BasicSettings,
  PaymentSettings,
  TaxSettings,
  NotificationSettings,
  SecuritySettings,
  OperationLog,
  OperationLogParams,
} from '@/types';
import api from '@/lib/api';
import { formatDate } from '@/lib/utils';
import styles from './page.module.css';

const FormItem = Form.Item;
const TabPane = Tabs.TabPane;
const { TextArea } = Input;

/**
 * 系统设置页面
 */
const SettingsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('basic');
  const [loading, setLoading] = useState(false);
  const [basicForm] = Form.useForm<BasicSettings>();
  const [paymentForm] = Form.useForm<PaymentSettings>();
  const [taxForm] = Form.useForm<TaxSettings>();
  const [notificationForm] = Form.useForm<NotificationSettings>();
  const [securityForm] = Form.useForm<SecuritySettings>();

  // 操作日志
  const [logs, setLogs] = useState<OperationLog[]>([]);
  const [logParams, setLogParams] = useState<OperationLogParams>({
    page: 1,
    limit: 10,
  });
  const [logTotal, setLogTotal] = useState(0);

  // 加载基础设置
  const loadBasicSettings = async () => {
    try {
      const response = await api.get('/settings/basic');
      basicForm.setFieldsValue(response.data);
    } catch (error: any) {
      Message.error('加载基础设置失败');
    }
  };

  // 保存基础设置
  const saveBasicSettings = async (values: BasicSettings) => {
    setLoading(true);
    try {
      await api.post('/settings/basic', values);
      Message.success('基础设置保存成功');
    } catch (error: any) {
      Message.error(error.message || '保存失败');
    } finally {
      setLoading(false);
    }
  };

  // 加载支付设置
  const loadPaymentSettings = async () => {
    try {
      const response = await api.get('/settings/payment');
      paymentForm.setFieldsValue(response.data);
    } catch (error: any) {
      Message.error('加载支付设置失败');
    }
  };

  // 保存支付设置
  const savePaymentSettings = async (values: PaymentSettings) => {
    setLoading(true);
    try {
      await api.post('/settings/payment', values);
      Message.success('支付设置保存成功');
    } catch (error: any) {
      Message.error(error.message || '保存失败');
    } finally {
      setLoading(false);
    }
  };

  // 加载税务设置
  const loadTaxSettings = async () => {
    try {
      const response = await api.get('/settings/tax');
      taxForm.setFieldsValue(response.data);
    } catch (error: any) {
      Message.error('加载税务设置失败');
    }
  };

  // 保存税务设置
  const saveTaxSettings = async (values: TaxSettings) => {
    setLoading(true);
    try {
      await api.post('/settings/tax', values);
      Message.success('税务设置保存成功');
    } catch (error: any) {
      Message.error(error.message || '保存失败');
    } finally {
      setLoading(false);
    }
  };

  // 加载通知设置
  const loadNotificationSettings = async () => {
    try {
      const response = await api.get('/settings/notification');
      notificationForm.setFieldsValue(response.data);
    } catch (error: any) {
      Message.error('加载通知设置失败');
    }
  };

  // 保存通知设置
  const saveNotificationSettings = async (values: NotificationSettings) => {
    setLoading(true);
    try {
      await api.post('/settings/notification', values);
      Message.success('通知设置保存成功');
    } catch (error: any) {
      Message.error(error.message || '保存失败');
    } finally {
      setLoading(false);
    }
  };

  // 加载安全设置
  const loadSecuritySettings = async () => {
    try {
      const response = await api.get('/settings/security');
      securityForm.setFieldsValue(response.data);
    } catch (error: any) {
      Message.error('加载安全设置失败');
    }
  };

  // 保存安全设置
  const saveSecuritySettings = async (values: SecuritySettings) => {
    setLoading(true);
    try {
      await api.post('/settings/security', values);
      Message.success('安全设置保存成功');
    } catch (error: any) {
      Message.error(error.message || '保存失败');
    } finally {
      setLoading(false);
    }
  };

  // 加载操作日志
  const loadOperationLogs = async () => {
    try {
      const response = await api.get('/settings/logs', { params: logParams });
      setLogs(response.data.items || []);
      setLogTotal(response.data.total || 0);
    } catch (error: any) {
      Message.error('加载操作日志失败');
    }
  };

  // 操作日志表格列
  const logColumns = [
    {
      title: '操作人',
      dataIndex: 'adminName',
      width: 100,
    },
    {
      title: '操作类型',
      dataIndex: 'action',
      width: 120,
      render: (action: string) => <Tag color="blue">{action}</Tag>,
    },
    {
      title: '模块',
      dataIndex: 'module',
      width: 100,
    },
    {
      title: '操作描述',
      dataIndex: 'description',
      ellipsis: true,
    },
    {
      title: 'IP地址',
      dataIndex: 'ip',
      width: 140,
    },
    {
      title: '操作时间',
      dataIndex: 'createdAt',
      width: 180,
      render: (time: string) => formatDate(time),
    },
  ];

  // 初始化
  useEffect(() => {
    if (activeTab === 'basic') {
      loadBasicSettings();
    } else if (activeTab === 'payment') {
      loadPaymentSettings();
    } else if (activeTab === 'tax') {
      loadTaxSettings();
    } else if (activeTab === 'notification') {
      loadNotificationSettings();
    } else if (activeTab === 'security') {
      loadSecuritySettings();
    } else if (activeTab === 'logs') {
      loadOperationLogs();
    }
  }, [activeTab, logParams]);

  return (
    <div className={styles.container}>
      <Card title="系统设置" bordered={false}>
        <Tabs activeTab={activeTab} onChange={setActiveTab} type="card-gutter">
          {/* 基础设置 */}
          <TabPane key="basic" title="基础设置">
            <Form
              form={basicForm}
              layout="vertical"
              onSubmit={saveBasicSettings}
              style={{ maxWidth: 600 }}
            >
              <FormItem
                label="平台名称"
                field="platformName"
                rules={[{ required: true, message: '请输入平台名称' }]}
              >
                <Input placeholder="请输入平台名称" />
              </FormItem>

              <FormItem label="平台Logo" field="platformLogo">
                <Upload
                  action="/api/upload"
                  listType="picture-card"
                  limit={1}
                />
              </FormItem>

              <FormItem
                label="联系电话"
                field="contactPhone"
                rules={[{ required: true, message: '请输入联系电话' }]}
              >
                <Input placeholder="请输入联系电话" />
              </FormItem>

              <FormItem
                label="联系邮箱"
                field="contactEmail"
                rules={[
                  { required: true, message: '请输入联系邮箱' },
                  { type: 'email', message: '邮箱格式不正确' },
                ]}
              >
                <Input placeholder="请输入联系邮箱" />
              </FormItem>

              <FormItem
                label="服务费率"
                field="serviceFeeRate"
                rules={[{ required: true, message: '请输入服务费率' }]}
              >
                <InputNumber
                  placeholder="请输入服务费率"
                  min={0}
                  max={100}
                  suffix="%"
                  style={{ width: '100%' }}
                />
              </FormItem>

              <FormItem
                label="最低充值金额"
                field="minRechargeAmount"
                rules={[{ required: true, message: '请输入最低充值金额' }]}
              >
                <InputNumber
                  placeholder="请输入最低充值金额"
                  min={0}
                  prefix="¥"
                  style={{ width: '100%' }}
                />
              </FormItem>

              <FormItem
                label="自动确认天数"
                field="autoConfirmDays"
                rules={[{ required: true, message: '请输入自动确认天数' }]}
                extra="工作完成后未验收，自动确认的天数"
              >
                <InputNumber
                  placeholder="请输入自动确认天数"
                  min={1}
                  max={30}
                  suffix="天"
                  style={{ width: '100%' }}
                />
              </FormItem>

              <FormItem>
                <Space>
                  <Button type="primary" htmlType="submit" loading={loading} icon={<IconSave />}>
                    保存设置
                  </Button>
                  <Button onClick={() => loadBasicSettings()} icon={<IconRefresh />}>
                    重置
                  </Button>
                </Space>
              </FormItem>
            </Form>
          </TabPane>

          {/* 支付设置 */}
          <TabPane key="payment" title="支付设置">
            <Form
              form={paymentForm}
              layout="vertical"
              onSubmit={savePaymentSettings}
              style={{ maxWidth: 600 }}
            >
              <FormItem label="支付宝" field="alipayEnabled" triggerPropName="checked">
                <Switch />
              </FormItem>

              <FormItem label="支付宝AppId" field="alipayAppId">
                <Input placeholder="请输入支付宝AppId" />
              </FormItem>

              <FormItem label="微信支付" field="wechatEnabled" triggerPropName="checked">
                <Switch />
              </FormItem>

              <FormItem label="微信商户号" field="wechatMchId">
                <Input placeholder="请输入微信商户号" />
              </FormItem>

              <FormItem label="对公转账" field="bankTransferEnabled" triggerPropName="checked">
                <Switch />
              </FormItem>

              <FormItem
                label="结算周期"
                field="settlementCycle"
                extra="自动结算的周期天数"
              >
                <InputNumber
                  placeholder="请输入结算周期"
                  min={1}
                  max={30}
                  suffix="天"
                  style={{ width: '100%' }}
                />
              </FormItem>

              <FormItem>
                <Space>
                  <Button type="primary" htmlType="submit" loading={loading} icon={<IconSave />}>
                    保存设置
                  </Button>
                  <Button onClick={() => loadPaymentSettings()} icon={<IconRefresh />}>
                    重置
                  </Button>
                </Space>
              </FormItem>
            </Form>
          </TabPane>

          {/* 税务设置 */}
          <TabPane key="tax" title="税务设置">
            <Form
              form={taxForm}
              layout="vertical"
              onSubmit={saveTaxSettings}
              style={{ maxWidth: 600 }}
            >
              <FormItem label="启用自动扣税" field="taxEnabled" triggerPropName="checked">
                <Switch />
              </FormItem>

              <FormItem label="起征点" field="taxThreshold">
                <InputNumber
                  placeholder="请输入起征点"
                  min={0}
                  prefix="¥"
                  style={{ width: '100%' }}
                />
              </FormItem>

              <FormItem label="自动申报" field="taxReportingEnabled" triggerPropName="checked">
                <Switch />
              </FormItem>

              <FormItem>
                <Space>
                  <Button type="primary" htmlType="submit" loading={loading} icon={<IconSave />}>
                    保存设置
                  </Button>
                  <Button onClick={() => loadTaxSettings()} icon={<IconRefresh />}>
                    重置
                  </Button>
                </Space>
              </FormItem>
            </Form>
          </TabPane>

          {/* 通知设置 */}
          <TabPane key="notification" title="通知设置">
            <Form
              form={notificationForm}
              layout="vertical"
              onSubmit={saveNotificationSettings}
              style={{ maxWidth: 600 }}
            >
              <FormItem label="短信通知" field="smsEnabled" triggerPropName="checked">
                <Switch />
              </FormItem>

              <FormItem label="短信服务商" field="smsProvider">
                <Radio.Group>
                  <Radio value="aliyun">阿里云</Radio>
                  <Radio value="tencent">腾讯云</Radio>
                </Radio.Group>
              </FormItem>

              <FormItem label="邮件通知" field="emailEnabled" triggerPropName="checked">
                <Switch />
              </FormItem>

              <FormItem label="邮件服务器" field="emailHost">
                <Input placeholder="请输入邮件服务器地址" />
              </FormItem>

              <FormItem label="推送通知" field="pushEnabled" triggerPropName="checked">
                <Switch />
              </FormItem>

              <FormItem>
                <Space>
                  <Button type="primary" htmlType="submit" loading={loading} icon={<IconSave />}>
                    保存设置
                  </Button>
                  <Button onClick={() => loadNotificationSettings()} icon={<IconRefresh />}>
                    重置
                  </Button>
                </Space>
              </FormItem>
            </Form>
          </TabPane>

          {/* 安全设置 */}
          <TabPane key="security" title="安全设置">
            <Form
              form={securityForm}
              layout="vertical"
              onSubmit={saveSecuritySettings}
              style={{ maxWidth: 600 }}
            >
              <FormItem label="密码最小长度" field="passwordMinLength">
                <InputNumber
                  placeholder="请输入密码最小长度"
                  min={6}
                  max={20}
                  style={{ width: '100%' }}
                />
              </FormItem>

              <FormItem
                label="密码需要特殊字符"
                field="passwordRequireSpecial"
                triggerPropName="checked"
              >
                <Switch />
              </FormItem>

              <FormItem label="最大登录尝试次数" field="loginMaxAttempts">
                <InputNumber
                  placeholder="请输入最大登录尝试次数"
                  min={3}
                  max={10}
                  style={{ width: '100%' }}
                />
              </FormItem>

              <FormItem label="账号锁定时长" field="lockoutDuration">
                <InputNumber
                  placeholder="请输入账号锁定时长"
                  min={10}
                  max={120}
                  suffix="分钟"
                  style={{ width: '100%' }}
                />
              </FormItem>

              <FormItem label="会话超时时间" field="sessionTimeout">
                <InputNumber
                  placeholder="请输入会话超时时间"
                  min={30}
                  max={480}
                  suffix="分钟"
                  style={{ width: '100%' }}
                />
              </FormItem>

              <FormItem
                label="启用双因素认证"
                field="twoFactorEnabled"
                triggerPropName="checked"
              >
                <Switch />
              </FormItem>

              <FormItem>
                <Space>
                  <Button type="primary" htmlType="submit" loading={loading} icon={<IconSave />}>
                    保存设置
                  </Button>
                  <Button onClick={() => loadSecuritySettings()} icon={<IconRefresh />}>
                    重置
                  </Button>
                </Space>
              </FormItem>
            </Form>
          </TabPane>

          {/* 操作日志 */}
          <TabPane key="logs" title="操作日志">
            <Table
              columns={logColumns}
              data={logs}
              pagination={{
                total: logTotal,
                current: logParams.page,
                pageSize: logParams.limit,
                showTotal: true,
                onChange: (page, pageSize) => {
                  setLogParams({ ...logParams, page, limit: pageSize });
                },
              }}
              border
              stripe
            />
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
};

export default SettingsPage;
