'use client';

import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Input,
  Space,
  Message,
  Statistic,
  Grid,
  Select,
} from '@arco-design/web-react';

const { Row, Col } = Grid;
import {
  IconDownload,
  IconSearch,
  IconRefresh,
} from '@arco-design/web-react/icon';
import type { WorkerSalaryReportItem, WorkerSalaryReportParams, ExportFormat } from '@/types';
import api from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import styles from './page.module.css';

// Mock 数据（仅用于开发测试）
const mockData: WorkerSalaryReportItem[] = [
  {
    workerId: 1,
    workerName: '张三',
    idCardNo: '110101******1234',
    phone: '138****8001',
    orderCount: 5,
    workDays: 20,
    grossSalary: 15000,
    tax: 450,
    netSalary: 14550,
    yearlyIncome: 180000,
    yearlyTax: 5400,
  },
  {
    workerId: 2,
    workerName: '李四',
    idCardNo: '110101******2345',
    phone: '138****8002',
    orderCount: 8,
    workDays: 25,
    grossSalary: 22000,
    tax: 880,
    netSalary: 21120,
    yearlyIncome: 264000,
    yearlyTax: 10560,
  },
  {
    workerId: 3,
    workerName: '王五',
    idCardNo: '110101******3456',
    phone: '138****8003',
    orderCount: 3,
    workDays: 15,
    grossSalary: 10000,
    tax: 200,
    netSalary: 9800,
    yearlyIncome: 120000,
    yearlyTax: 2400,
  },
  {
    workerId: 4,
    workerName: '赵六',
    idCardNo: '110101******4567',
    phone: '138****8004',
    orderCount: 6,
    workDays: 22,
    grossSalary: 18000,
    tax: 600,
    netSalary: 17400,
    yearlyIncome: 216000,
    yearlyTax: 7200,
  },
  {
    workerId: 5,
    workerName: '孙七',
    idCardNo: '110101******5678',
    phone: '138****8005',
    orderCount: 10,
    workDays: 28,
    grossSalary: 28000,
    tax: 1400,
    netSalary: 26600,
    yearlyIncome: 336000,
    yearlyTax: 16800,
  },
  {
    workerId: 6,
    workerName: '周八',
    idCardNo: '110101******6789',
    phone: '138****8006',
    orderCount: 4,
    workDays: 18,
    grossSalary: 12000,
    tax: 300,
    netSalary: 11700,
    yearlyIncome: 144000,
    yearlyTax: 3600,
  },
  {
    workerId: 7,
    workerName: '吴九',
    idCardNo: '110101******7890',
    phone: '138****8007',
    orderCount: 7,
    workDays: 24,
    grossSalary: 20000,
    tax: 800,
    netSalary: 19200,
    yearlyIncome: 240000,
    yearlyTax: 9600,
  },
  {
    workerId: 8,
    workerName: '郑十',
    idCardNo: '110101******8901',
    phone: '138****8008',
    orderCount: 9,
    workDays: 26,
    grossSalary: 25000,
    tax: 1250,
    netSalary: 23750,
    yearlyIncome: 300000,
    yearlyTax: 15000,
  },
];

/**
 * 工人薪酬报表页面
 */
const WorkerSalaryReportPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  // 开发环境下直接使用 Mock 数据初始化
  const [data, setData] = useState<WorkerSalaryReportItem[]>(
    process.env.NODE_ENV === 'development' ? mockData : []
  );
  const [mounted, setMounted] = useState(false);
  // 生成最近12个月份选项
  const generateMonthOptions = () => {
    const options = [];
    const now = new Date();
    for (let i = 0; i < 12; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const value = date.toISOString().slice(0, 7);
      const label = `${date.getFullYear()}年${String(date.getMonth() + 1).padStart(2, '0')}月`;
      options.push({ label, value });
    }
    return options;
  };

  const [params, setParams] = useState<WorkerSalaryReportParams>({
    month: new Date().toISOString().slice(0, 7), // 当前月份 YYYY-MM
  });
  
  // 计算初始统计数据
  const getInitialStatistics = () => {
    if (process.env.NODE_ENV === 'development') {
      return {
        totalWorkers: mockData.length,
        totalOrders: mockData.reduce((sum, item) => sum + item.orderCount, 0),
        totalGrossSalary: mockData.reduce((sum, item) => sum + item.grossSalary, 0),
        totalTax: mockData.reduce((sum, item) => sum + item.tax, 0),
        totalNetSalary: mockData.reduce((sum, item) => sum + item.netSalary, 0),
      };
    }
    return {
      totalWorkers: 0,
      totalOrders: 0,
      totalGrossSalary: 0,
      totalTax: 0,
      totalNetSalary: 0,
    };
  };
  
  const [statistics, setStatistics] = useState(getInitialStatistics());

  // 表格列配置
  const columns = [
    {
      key: 'index',
      title: '序号',
      dataIndex: 'index',
      width: 60,
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      key: 'workerName',
      title: '工人姓名',
      dataIndex: 'workerName',
      width: 100,
      fixed: 'left' as const,
    },
    {
      key: 'idCardNo',
      title: '身份证号',
      dataIndex: 'idCardNo',
      width: 180,
    },
    {
      key: 'phone',
      title: '手机号',
      dataIndex: 'phone',
      width: 120,
    },
    {
      key: 'orderCount',
      title: '订单数',
      dataIndex: 'orderCount',
      width: 80,
      align: 'right' as const,
    },
    {
      key: 'workDays',
      title: '工作天数',
      dataIndex: 'workDays',
      width: 100,
      align: 'right' as const,
      render: (value: number) => `${value} 天`,
    },
    {
      key: 'grossSalary',
      title: '应发工资',
      dataIndex: 'grossSalary',
      width: 120,
      align: 'right' as const,
      render: (value: number) => formatCurrency(value),
    },
    {
      key: 'tax',
      title: '个人所得税',
      dataIndex: 'tax',
      width: 120,
      align: 'right' as const,
      render: (value: number) => formatCurrency(value),
    },
    {
      key: 'netSalary',
      title: '实发工资',
      dataIndex: 'netSalary',
      width: 120,
      align: 'right' as const,
      render: (value: number) => (
        <span style={{ color: '#00b42a', fontWeight: 'bold' }}>
          {formatCurrency(value)}
        </span>
      ),
    },
    {
      key: 'yearlyIncome',
      title: '年度累计收入',
      dataIndex: 'yearlyIncome',
      width: 140,
      align: 'right' as const,
      render: (value: number) => formatCurrency(value),
    },
    {
      key: 'yearlyTax',
      title: '年度累计个税',
      dataIndex: 'yearlyTax',
      width: 140,
      align: 'right' as const,
      render: (value: number) => formatCurrency(value),
    },
  ];

  // 计算统计数据
  const calculateStatistics = (items: WorkerSalaryReportItem[]) => {
    return {
      totalWorkers: items.length,
      totalOrders: items.reduce((sum: number, item: WorkerSalaryReportItem) => {
        const value = Number(item.orderCount) || 0;
        return sum + value;
      }, 0),
      totalGrossSalary: items.reduce((sum: number, item: WorkerSalaryReportItem) => {
        const value = Number(item.grossSalary) || 0;
        return sum + value;
      }, 0),
      totalTax: items.reduce((sum: number, item: WorkerSalaryReportItem) => {
        const value = Number(item.tax) || 0;
        return sum + value;
      }, 0),
      totalNetSalary: items.reduce((sum: number, item: WorkerSalaryReportItem) => {
        const value = Number(item.netSalary) || 0;
        return sum + value;
      }, 0),
    };
  };

  // 加载数据
  const loadData = async () => {
    setLoading(true);
    try {
      const response = await api.get('/reports/worker-salary', {
        params,
      });
      const items = response.data.items || [];
      setData(items);
      setStatistics(calculateStatistics(items));
      
      Message.success(`数据加载成功，共 ${items.length} 条记录`);
    } catch (error: any) {
      console.error('加载数据失败:', error);
      
      // 开发环境下使用 Mock 数据
      if (process.env.NODE_ENV === 'development') {
        console.log('使用 Mock 数据');
        setData(mockData);
        setStatistics(calculateStatistics(mockData));
        Message.info('当前使用模拟数据（API 未实现）');
      } else {
        Message.error(error.message || '数据加载失败');
        setData([]);
        setStatistics({
          totalWorkers: 0,
          totalOrders: 0,
          totalGrossSalary: 0,
          totalTax: 0,
          totalNetSalary: 0,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // 导出报表
  const handleExport = async (format: ExportFormat) => {
    try {
      Message.loading(`正在导出${format.toUpperCase()}文件...`);
      const response = await api.post(
        '/reports/export',
        {
          type: 'worker-salary',
          format,
          params,
        },
        {
          responseType: 'blob',
        }
      );

      // 创建下载链接
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `工人薪酬报表_${params.month}.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      Message.success('导出成功');
    } catch (error: any) {
      Message.error(error.message || '导出失败');
    }
  };

  // 挂载状态
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  // 在开发环境下显示提示
  const isDevelopment = process.env.NODE_ENV === 'development';

  return (
    <div className={styles.container}>
      {isDevelopment && (
        <Card 
          style={{ marginBottom: 16, backgroundColor: '#fff7e6', borderColor: '#ffa940' }}
        >
          <Space>
            <span style={{ color: '#fa8c16' }}>👨‍💻</span>
            <span style={{ color: '#595959' }}>
              <strong>开发模式</strong>：当前显示的是模拟数据。点击“查询”或“刷新”按钮尝试连接 API。
            </span>
          </Space>
        </Card>
      )}
      <Card
        title="工人薪酬报表"
        extra={
          <Space>
            <Button type="primary" icon={<IconDownload />} onClick={() => handleExport('excel')}>
              导出 Excel
            </Button>
            <Button icon={<IconRefresh />} onClick={loadData}>
              刷新
            </Button>
          </Space>
        }
      >
        {/* 统计卡片 */}
        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={6}>
            <Card>
              <Statistic
                title="工人总数"
                value={statistics.totalWorkers}
                suffix="人"
                styleValue={{ color: '#165dff' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="订单总数"
                value={statistics.totalOrders}
                suffix="单"
                styleValue={{ color: '#722ed1' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="应发工资总额"
                value={statistics.totalGrossSalary}
                prefix="¥"
                precision={2}
                styleValue={{ color: '#f77234' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="实发工资总额"
                value={statistics.totalNetSalary}
                prefix="¥"
                precision={2}
                styleValue={{ color: '#00b42a' }}
              />
            </Card>
          </Col>
        </Row>

        {/* 查询条件 */}
        <div className={styles.filterBar}>
          <Space size="medium">
            <Select
              style={{ width: 200 }}
              placeholder="选择月份"
              value={params.month}
              onChange={(value) => setParams({ ...params, month: value })}
              options={generateMonthOptions()}
            />
            <Input
              style={{ width: 200 }}
              placeholder="搜索工人姓名或手机号"
              prefix={<IconSearch />}
              value={params.keyword}
              onChange={(value) => setParams({ ...params, keyword: value })}
              allowClear
            />
            <Button type="primary" icon={<IconSearch />} onClick={loadData}>
              查询
            </Button>
          </Space>
        </div>

        {/* 数据表格 */}
        <Table
          columns={columns}
          data={data}
          loading={loading}
          pagination={false}
          scroll={{ x: 1400, y: 600 }}
          border
          stripe
          rowKey={(record, index) => record.workerId?.toString() || `row-${index}`}
          noDataElement={
            <div style={{ padding: '40px', textAlign: 'center', color: '#86909c' }}>
              <div style={{ fontSize: 16, marginBottom: 8 }}>暂无数据</div>
              <div style={{ fontSize: 14 }}>请选择月份并点击查询按钮</div>
            </div>
          }
        />

        {/* 汇总行 */}
        {data.length > 0 && (
          <Card style={{ marginTop: 16, backgroundColor: '#f7f8fa' }}>
            <Row gutter={16}>
              <Col span={4}>
                <div style={{ fontWeight: 'bold' }}>合计</div>
              </Col>
              <Col span={3}>
                <div>
                  <div style={{ fontSize: 12, color: '#86909c' }}>订单总数</div>
                  <div style={{ fontWeight: 'bold' }}>
                    {data.reduce((sum, item) => sum + item.orderCount, 0)}
                  </div>
                </div>
              </Col>
              <Col span={3}>
                <div>
                  <div style={{ fontSize: 12, color: '#86909c' }}>工作天数</div>
                  <div style={{ fontWeight: 'bold' }}>
                    {data.reduce((sum, item) => sum + item.workDays, 0)} 天
                  </div>
                </div>
              </Col>
              <Col span={4}>
                <div>
                  <div style={{ fontSize: 12, color: '#86909c' }}>应发工资</div>
                  <div style={{ fontWeight: 'bold' }}>
                    {formatCurrency(data.reduce((sum, item) => sum + item.grossSalary, 0))}
                  </div>
                </div>
              </Col>
              <Col span={4}>
                <div>
                  <div style={{ fontSize: 12, color: '#86909c' }}>个人所得税</div>
                  <div style={{ fontWeight: 'bold' }}>
                    {formatCurrency(data.reduce((sum, item) => sum + item.tax, 0))}
                  </div>
                </div>
              </Col>
              <Col span={4}>
                <div>
                  <div style={{ fontSize: 12, color: '#86909c' }}>实发工资</div>
                  <div style={{ fontWeight: 'bold', color: '#00b42a', fontSize: 16 }}>
                    {formatCurrency(data.reduce((sum, item) => sum + item.netSalary, 0))}
                  </div>
                </div>
              </Col>
            </Row>
          </Card>
        )}
      </Card>
    </div>
  );
};

export default WorkerSalaryReportPage;
