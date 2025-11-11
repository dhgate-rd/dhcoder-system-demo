'use client';

import React, { useState, useEffect } from 'react';
import {
  Card,
  Button,
  DatePicker,
  Space,
  Message,
  Statistic,
  Grid,
  Radio,
} from '@arco-design/web-react';

const { Row, Col } = Grid;
import {
  IconDownload,
  IconRefresh,
  IconArrowRise,
} from '@arco-design/web-react/icon';
import ReactECharts from 'echarts-for-react';
import type { FinanceReportData, FinanceReportParams, ExportFormat } from '@/types';
import api from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import styles from './page.module.css';

// Mock 数据（仅用于开发测试）
const mockData: FinanceReportData = {
  totalRevenue: 500000,
  serviceRevenue: 50000,
  totalExpense: 350000,
  workerSalary: 300000,
  taxExpense: 50000,
  grossProfit: 150000,
  netProfit: 100000,
  profitMargin: 20,
  totalOrders: 150,
  completedOrders: 120,
  averageOrderAmount: 3333.33,
  revenueTrend: [
    { date: '2024-01-01', value: 15000 },
    { date: '2024-01-02', value: 18000 },
    { date: '2024-01-03', value: 22000 },
    { date: '2024-01-04', value: 19000 },
    { date: '2024-01-05', value: 25000 },
    { date: '2024-01-06', value: 28000 },
    { date: '2024-01-07', value: 30000 },
  ],
  orderTrend: [
    { date: '2024-01-01', value: 5 },
    { date: '2024-01-02', value: 8 },
    { date: '2024-01-03', value: 12 },
    { date: '2024-01-04', value: 10 },
    { date: '2024-01-05', value: 15 },
    { date: '2024-01-06', value: 18 },
    { date: '2024-01-07', value: 20 },
  ],
  profitTrend: [
    { date: '2024-01-01', value: 3000 },
    { date: '2024-01-02', value: 3600 },
    { date: '2024-01-03', value: 4400 },
    { date: '2024-01-04', value: 3800 },
    { date: '2024-01-05', value: 5000 },
    { date: '2024-01-06', value: 5600 },
    { date: '2024-01-07', value: 6000 },
  ],
};

const { RangePicker } = DatePicker;

/**
 * 财务报表页面
 */
const FinanceReportPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<FinanceReportData | null>(null);
  const [mounted, setMounted] = useState(false);
  const [params, setParams] = useState<FinanceReportParams>({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      .toISOString()
      .split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    dimension: 'day',
  });

  // 加载数据
  const loadData = async () => {
    setLoading(true);
    try {
      const response = await api.get('/reports/finance', {
        params,
      });
      setData(response.data);
      Message.success('数据加载成功');
    } catch (error: any) {
      console.error('加载数据失败:', error);
      
      // 开发环境下使用 Mock 数据
      if (process.env.NODE_ENV === 'development') {
        console.log('使用 Mock 数据');
        setData(mockData);
        Message.info('当前使用模拟数据（API 未实现）');
      } else {
        Message.error(error.message || '数据加载失败');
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
          type: 'finance',
          format,
          params,
        },
        {
          responseType: 'blob',
        }
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute(
        'download',
        `财务报表_${params.startDate}_${params.endDate}.${format}`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      Message.success('导出成功');
    } catch (error: any) {
      Message.error(error.message || '导出失败');
    }
  };



  // 收入趋势图配置
  const revenueChartOption = {
    title: {
      text: '收入趋势',
      left: 'center',
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
      },
      formatter: (params: any) => {
        return `${params[0].axisValue}<br/>收入: ¥${params[0].value.toFixed(2)}`;
      },
    },
    xAxis: {
      type: 'category',
      data: data?.revenueTrend.map((item) => item.date) || [],
      boundaryGap: false,
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '¥{value}',
      },
    },
    series: [
      {
        name: '收入',
        type: 'line',
        smooth: true,
        data: data?.revenueTrend.map((item) => item.value) || [],
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(22, 93, 255, 0.3)' },
              { offset: 1, color: 'rgba(22, 93, 255, 0.05)' },
            ],
          },
        },
        lineStyle: {
          color: '#165dff',
        },
        itemStyle: {
          color: '#165dff',
        },
      },
    ],
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
  };

  // 订单趋势图配置
  const orderChartOption = {
    title: {
      text: '订单趋势',
      left: 'center',
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
      },
    },
    xAxis: {
      type: 'category',
      data: data?.orderTrend.map((item) => item.date) || [],
    },
    yAxis: {
      type: 'value',
    },
    series: [
      {
        name: '订单数',
        type: 'bar',
        data: data?.orderTrend.map((item) => item.value) || [],
        itemStyle: {
          color: '#00b42a',
        },
      },
    ],
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
  };

  // 利润趋势图配置
  const profitChartOption = {
    title: {
      text: '利润趋势',
      left: 'center',
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
      },
    },
    xAxis: {
      type: 'category',
      data: data?.profitTrend.map((item) => item.date) || [],
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '¥{value}',
      },
    },
    series: [
      {
        name: '利润',
        type: 'line',
        smooth: true,
        data: data?.profitTrend.map((item) => item.value) || [],
        lineStyle: {
          color: '#f77234',
        },
        itemStyle: {
          color: '#f77234',
        },
      },
    ],
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
  };

  // 挂载状态
  useEffect(() => {
    setMounted(true);
  }, []);

  // 初始加载
  useEffect(() => {
    if (mounted) {
      loadData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  if (!mounted) {
    return null;
  }

  return (
    <div className={styles.container}>
      <Card
        title="财务报表"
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
        {/* 查询条件 */}
        <div className={styles.filterBar}>
          <Space size="medium">
            <RangePicker
              style={{ width: 300 }}
              value={[params.startDate, params.endDate]}
              onChange={(dates) => {
                if (dates && dates.length === 2) {
                  setParams({
                    ...params,
                    startDate: dates[0],
                    endDate: dates[1],
                  });
                }
              }}
            />
            <Radio.Group
              value={params.dimension}
              onChange={(value) =>
                setParams({ ...params, dimension: value })
              }
            >
              <Radio value="day">按天</Radio>
              <Radio value="week">按周</Radio>
              <Radio value="month">按月</Radio>
            </Radio.Group>
            <Button type="primary" onClick={loadData}>
              查询
            </Button>
          </Space>
        </div>

        {/* 核心指标 */}
        <Row gutter={16} style={{ marginTop: 24, marginBottom: 24 }}>
          <Col span={6}>
            <Card>
              <Statistic
                title="总收入"
                value={data?.totalRevenue || 0}
                prefix="¥"
                precision={2}
                styleValue={{ color: '#165dff', fontSize: 28 }}
                extra={
                  <Space>
                    <IconArrowRise style={{ color: '#00b42a' }} />
                    <span style={{ color: '#00b42a' }}>12.5%</span>
                  </Space>
                }
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="总支出"
                value={data?.totalExpense || 0}
                prefix="¥"
                precision={2}
                styleValue={{ color: '#f53f3f', fontSize: 28 }}
                extra={
                  <Space>
                    <IconArrowRise style={{ color: '#f53f3f' }} />
                    <span style={{ color: '#f53f3f' }}>8.3%</span>
                  </Space>
                }
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="净利润"
                value={data?.netProfit || 0}
                prefix="¥"
                precision={2}
                styleValue={{ color: '#00b42a', fontSize: 28 }}
                extra={
                  <Space>
                    <IconArrowRise style={{ color: '#00b42a' }} />
                    <span style={{ color: '#00b42a' }}>15.2%</span>
                  </Space>
                }
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="利润率"
                value={data?.profitMargin || 0}
                suffix="%"
                precision={2}
                styleValue={{ color: '#722ed1', fontSize: 28 }}
              />
            </Card>
          </Col>
        </Row>

        {/* 详细指标 */}
        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={8}>
            <Card title="收入明细">
              <Space direction="vertical" style={{ width: '100%' }}>
                <div className={styles.detailItem}>
                  <span>服务费收入</span>
                  <span className={styles.detailValue}>
                    {formatCurrency(data?.serviceRevenue || 0)}
                  </span>
                </div>
              </Space>
            </Card>
          </Col>
          <Col span={8}>
            <Card title="支出明细">
              <Space direction="vertical" style={{ width: '100%' }}>
                <div className={styles.detailItem}>
                  <span>工人薪酬支出</span>
                  <span className={styles.detailValue}>
                    {formatCurrency(data?.workerSalary || 0)}
                  </span>
                </div>
                <div className={styles.detailItem}>
                  <span>税费支出</span>
                  <span className={styles.detailValue}>
                    {formatCurrency(data?.taxExpense || 0)}
                  </span>
                </div>
              </Space>
            </Card>
          </Col>
          <Col span={8}>
            <Card title="订单统计">
              <Space direction="vertical" style={{ width: '100%' }}>
                <div className={styles.detailItem}>
                  <span>总订单数</span>
                  <span className={styles.detailValue}>
                    {data?.totalOrders || 0} 单
                  </span>
                </div>
                <div className={styles.detailItem}>
                  <span>已完成订单</span>
                  <span className={styles.detailValue}>
                    {data?.completedOrders || 0} 单
                  </span>
                </div>
                <div className={styles.detailItem}>
                  <span>平均订单金额</span>
                  <span className={styles.detailValue}>
                    {formatCurrency(data?.averageOrderAmount || 0)}
                  </span>
                </div>
              </Space>
            </Card>
          </Col>
        </Row>

        {/* 趋势图表 */}
        <Row gutter={16}>
          <Col span={24}>
            <Card>
              <ReactECharts
                option={revenueChartOption}
                style={{ height: 300 }}
                notMerge={true}
                lazyUpdate={true}
              />
            </Card>
          </Col>
        </Row>

        <Row gutter={16} style={{ marginTop: 16 }}>
          <Col span={12}>
            <Card>
              <ReactECharts
                option={orderChartOption}
                style={{ height: 300 }}
                notMerge={true}
                lazyUpdate={true}
              />
            </Card>
          </Col>
          <Col span={12}>
            <Card>
              <ReactECharts
                option={profitChartOption}
                style={{ height: 300 }}
                notMerge={true}
                lazyUpdate={true}
              />
            </Card>
          </Col>
        </Row>
      </Card>
    </div>
  );
};

export default FinanceReportPage;
