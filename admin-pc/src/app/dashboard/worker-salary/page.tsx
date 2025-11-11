'use client';

import { useState } from 'react';
import {
  Card,
  Table,
  Button,
  Input,
  DatePicker,
  Space,
  Message,
  Statistic,
  Grid,
} from '@arco-design/web-react';
import { IconSearch, IconRefresh, IconDownload } from '@arco-design/web-react/icon';
import { get } from '@/lib/api';
import type { WorkerSalaryStats, WorkerSalaryQueryParams } from '@/types';
import dayjs from 'dayjs';
import styles from './workerSalary.module.css';

const { Row, Col } = Grid;

export default function WorkerSalaryReportPage() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<WorkerSalaryStats[]>([]);
  const [selectedMonth, setSelectedMonth] = useState(dayjs().format('YYYY-MM'));
  const [keyword, setKeyword] = useState('');

  // 统计汇总数据
  const summaryStats = {
    totalWorkers: data.length,
    totalOrders: data.reduce((sum, item) => sum + item.orderCount, 0),
    totalGrossSalary: data.reduce((sum, item) => sum + item.grossSalary, 0),
    totalTax: data.reduce((sum, item) => sum + item.tax, 0),
    totalNetSalary: data.reduce((sum, item) => sum + item.netSalary, 0),
  };

  // 查询报表
  const handleSearch = async () => {
    try {
      setLoading(true);
      const params: WorkerSalaryQueryParams = {
        month: selectedMonth,
        keyword,
      };

      const response = await get<WorkerSalaryStats[]>('/reports/worker-salary', {
        params,
      });

      if (response.code === 0) {
        setData(response.data);
        Message.success('查询成功');
      } else {
        Message.error(response.message || '查询失败');
      }
    } catch (error) {
      console.error('查询失败:', error);
      Message.error('查询失败');
    } finally {
      setLoading(false);
    }
  };

  // 导出报表
  const handleExport = async () => {
    try {
      Message.loading('正在导出，请稍候...');
      
      const params = new URLSearchParams({
        month: selectedMonth,
        keyword,
        export: 'excel',
      });

      // 下载文件
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || '/api';
      window.open(
        `${apiUrl}/reports/worker-salary/export?${params}`,
        '_blank'
      );

      Message.success('导出成功');
    } catch (error) {
      console.error('导出失败:', error);
      Message.error('导出失败');
    }
  };

  // 表格列配置
  const columns = [
    {
      title: '序号',
      width: 60,
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: '工人姓名',
      dataIndex: 'workerName',
      width: 120,
    },
    {
      title: '身份证号',
      dataIndex: 'idCardNo',
      width: 180,
      render: (value: string) => {
        if (!value) return '-';
        return value.replace(/^(.{6})(?:\d+)(.{4})$/, '$1******$2');
      },
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      width: 130,
    },
    {
      title: '本月订单数',
      dataIndex: 'orderCount',
      width: 100,
      sorter: (a: WorkerSalaryStats, b: WorkerSalaryStats) => a.orderCount - b.orderCount,
      render: (value: number) => `${value}个`,
    },
    {
      title: '工作天数',
      dataIndex: 'workDays',
      width: 100,
      sorter: (a: WorkerSalaryStats, b: WorkerSalaryStats) => a.workDays - b.workDays,
      render: (value: number) => `${value}天`,
    },
    {
      title: '应发工资',
      dataIndex: 'grossSalary',
      width: 120,
      sorter: (a: WorkerSalaryStats, b: WorkerSalaryStats) => a.grossSalary - b.grossSalary,
      render: (value: number) => `¥${value.toFixed(2)}`,
    },
    {
      title: '个人所得税',
      dataIndex: 'tax',
      width: 120,
      sorter: (a: WorkerSalaryStats, b: WorkerSalaryStats) => a.tax - b.tax,
      render: (value: number) => `¥${value.toFixed(2)}`,
    },
    {
      title: '实发工资',
      dataIndex: 'netSalary',
      width: 120,
      sorter: (a: WorkerSalaryStats, b: WorkerSalaryStats) => a.netSalary - b.netSalary,
      render: (value: number) => (
        <span style={{ color: '#00b42a', fontWeight: 600 }}>¥{value.toFixed(2)}</span>
      ),
    },
    {
      title: '年度累计收入',
      dataIndex: 'yearlyIncome',
      width: 130,
      render: (value: number) => `¥${value.toFixed(2)}`,
    },
    {
      title: '年度累计个税',
      dataIndex: 'yearlyTax',
      width: 130,
      render: (value: number) => `¥${value.toFixed(2)}`,
    },
  ];

  return (
    <div className={styles.container}>
      {/* 汇总统计卡片 */}
      <Row gutter={16} className={styles.summaryRow}>
        <Col span={6}>
          <Card>
            <Statistic
              title="工人总数"
              value={summaryStats.totalWorkers}
              suffix="人"
              styleValue={{ color: '#165dff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="订单总数"
              value={summaryStats.totalOrders}
              suffix="个"
              styleValue={{ color: '#00b42a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="应发工资总额"
              value={summaryStats.totalGrossSalary}
              prefix="¥"
              precision={2}
              styleValue={{ color: '#ff7d00' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="实发工资总额"
              value={summaryStats.totalNetSalary}
              prefix="¥"
              precision={2}
              styleValue={{ color: '#00b42a', fontWeight: 600 }}
            />
          </Card>
        </Col>
      </Row>

      {/* 报表主体 */}
      <Card
        title="工人薪酬报表"
        extra={
          <Space>
            <Button icon={<IconRefresh />} onClick={handleSearch}>
              刷新
            </Button>
            <Button
              type="primary"
              icon={<IconDownload />}
              onClick={handleExport}
              disabled={data.length === 0}
            >
              导出Excel
            </Button>
          </Space>
        }
      >
        {/* 搜索区域 */}
        <div className={styles.searchArea}>
          <Space>
            <DatePicker
              mode="month"
              format="YYYY-MM"
              value={selectedMonth}
              onChange={(value) => setSelectedMonth(value)}
              placeholder="选择月份"
              style={{ width: 200 }}
            />
            <Input.Search
              placeholder="搜索工人姓名/身份证号/手机号"
              style={{ width: 300 }}
              value={keyword}
              onChange={(value) => setKeyword(value)}
              allowClear
            />
            <Button type="primary" icon={<IconSearch />} onClick={handleSearch}>
              查询
            </Button>
          </Space>
        </div>

        {/* 表格 */}
        <Table
          columns={columns}
          data={data}
          loading={loading}
          rowKey="workerId"
          pagination={{
            showTotal: true,
            showJumper: true,
            sizeCanChange: true,
            defaultPageSize: 20,
            pageSizeOptions: [10, 20, 50, 100],
          }}
          scroll={{ x: 1600 }}
          summary={(currentData) => (
            <Table.Summary>
              <Table.Summary.Row>
                <Table.Summary.Cell colSpan={4}>合计</Table.Summary.Cell>
                <Table.Summary.Cell>
                  {currentData.reduce((sum, item) => sum + item.orderCount, 0)}个
                </Table.Summary.Cell>
                <Table.Summary.Cell>
                  {currentData.reduce((sum, item) => sum + item.workDays, 0)}天
                </Table.Summary.Cell>
                <Table.Summary.Cell>
                  ¥{currentData.reduce((sum, item) => sum + item.grossSalary, 0).toFixed(2)}
                </Table.Summary.Cell>
                <Table.Summary.Cell>
                  ¥{currentData.reduce((sum, item) => sum + item.tax, 0).toFixed(2)}
                </Table.Summary.Cell>
                <Table.Summary.Cell>
                  <strong style={{ color: '#00b42a' }}>
                    ¥{currentData.reduce((sum, item) => sum + item.netSalary, 0).toFixed(2)}
                  </strong>
                </Table.Summary.Cell>
                <Table.Summary.Cell>
                  ¥{currentData.reduce((sum, item) => sum + item.yearlyIncome, 0).toFixed(2)}
                </Table.Summary.Cell>
                <Table.Summary.Cell>
                  ¥{currentData.reduce((sum, item) => sum + item.yearlyTax, 0).toFixed(2)}
                </Table.Summary.Cell>
              </Table.Summary.Row>
            </Table.Summary>
          )}
        />
      </Card>
    </div>
  );
}
