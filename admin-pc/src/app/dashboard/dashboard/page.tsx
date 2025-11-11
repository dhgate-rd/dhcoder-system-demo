'use client';

import { useEffect, useState } from 'react';
import { Grid, Card, Statistic, Table, Spin } from '@arco-design/web-react';
import { IconArrowRise, IconArrowFall } from '@arco-design/web-react/icon';
import ReactECharts from 'echarts-for-react';
import { get } from '@/lib/api';
import type { DashboardStats, Demand, ApiResponse } from '@/types';
import styles from './dashboard.module.css';

const { Row, Col } = Grid;

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [latestDemands, setLatestDemands] = useState<Demand[]>([]);

  // 获取Dashboard数据
  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await get<DashboardStats>('/statistics/dashboard');
      if (response.code === 0) {
        setStats(response.data);
      }
      // 获取最新需求
      const demandsRes = await get<{ items: Demand[] }>('/demands?page=1&limit=5');
      if (demandsRes.code === 0) {
        setLatestDemands(demandsRes.data.items);
      }
    } catch (error) {
      console.error('获取Dashboard数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 需求趋势图表配置
  const demandTrendOption = {
    title: {
      text: '最近7天需求趋势',
      left: 'center',
      textStyle: { fontSize: 14 },
    },
    tooltip: {
      trigger: 'axis',
    },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    },
    yAxis: {
      type: 'value',
    },
    series: [
      {
        name: '新增需求',
        type: 'line',
        data: [120, 132, 101, 134, 90, 230, 210],
        smooth: true,
        itemStyle: { color: '#165dff' },
      },
      {
        name: '完成需求',
        type: 'line',
        data: [90, 100, 85, 110, 75, 180, 165],
        smooth: true,
        itemStyle: { color: '#00b42a' },
      },
    ],
  };

  // 需求类型分布饼图配置
  const categoryDistributionOption = {
    title: {
      text: '需求类型分布',
      left: 'center',
      textStyle: { fontSize: 14 },
    },
    tooltip: {
      trigger: 'item',
    },
    legend: {
      orient: 'vertical',
      left: 'left',
    },
    series: [
      {
        type: 'pie',
        radius: '50%',
        data: [
          { value: 335, name: '搬运' },
          { value: 310, name: '装卸' },
          { value: 234, name: '包装' },
          { value: 135, name: '仓储' },
          { value: 178, name: '其他' },
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)',
          },
        },
      },
    ],
  };

  // 最新需求表格列配置
  const demandColumns = [
    {
      title: '需求标题',
      dataIndex: 'title',
      width: 200,
    },
    {
      title: '企业名称',
      dataIndex: 'enterpriseName',
      width: 150,
    },
    {
      title: '需求人数',
      dataIndex: 'workerCount',
      width: 100,
      render: (value: number) => `${value}人`,
    },
    {
      title: '预算',
      dataIndex: 'budget',
      width: 100,
      render: (value: number) => `¥${value}`,
    },
    {
      title: '发布时间',
      dataIndex: 'createdAt',
      width: 180,
    },
  ];

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <Spin size={40} />
      </div>
    );
  }

  const statsData = [
    {
      title: '今日新增需求',
      value: stats?.todayDemands || 0,
      suffix: '个',
      color: '#165dff',
    },
    {
      title: '今日成交订单',
      value: stats?.todayOrders || 0,
      suffix: '个',
      color: '#00b42a',
    },
    {
      title: '今日交易金额',
      value: stats?.todayRevenue || 0,
      suffix: '元',
      color: '#ff7d00',
    },
    {
      title: '活跃工人数',
      value: stats?.activeWorkers || 0,
      suffix: '人',
      color: '#f53f3f',
    },
  ];

  return (
    <div className={styles.dashboardContainer}>
      <h1 className={styles.pageTitle}>数据概览</h1>

      {/* 统计卡片 */}
      <Row gutter={24} className={styles.statsRow}>
        {statsData.map((stat, index) => (
          <Col span={6} key={index}>
            <Card className={styles.statCard}>
              <Statistic
                title={stat.title}
                value={stat.value}
                suffix={stat.suffix}
                styleValue={{ color: stat.color }}
              />
            </Card>
          </Col>
        ))}
      </Row>

      {/* 图表区域 */}
      <Row gutter={24} className={styles.chartsRow}>
        <Col span={16}>
          <Card className={styles.chartCard}>
            <ReactECharts option={demandTrendOption} style={{ height: '350px' }} />
          </Card>
        </Col>
        <Col span={8}>
          <Card className={styles.chartCard}>
            <ReactECharts option={categoryDistributionOption} style={{ height: '350px' }} />
          </Card>
        </Col>
      </Row>

      {/* 数据表格区域 */}
      <Row gutter={24}>
        <Col span={24}>
          <Card title="最新需求" className={styles.tableCard}>
            <Table
              columns={demandColumns}
              data={latestDemands}
              pagination={false}
              rowKey="id"
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
