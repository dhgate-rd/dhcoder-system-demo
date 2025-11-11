'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  Grid,
  Statistic,
  Select,
  Space,
  Button,
  Table,
  Message,
} from '@arco-design/web-react';
import { IconRefresh, IconDownload } from '@arco-design/web-react/icon';
import ReactECharts from 'echarts-for-react';
import { get } from '@/lib/api';
import styles from './demands-statistics.module.css';

const { Row, Col } = Grid;
const Option = Select.Option;

interface StatisticsData {
  summary: {
    totalDemands: number;
    newDemands: number;
    completedDemands: number;
    cancelledDemands: number;
    inProgressDemands: number;
    avgCompletionTime: number;
    completionRate: number;
    avgResponseTime: number;
  };
  trends: any[];
  statusDistribution: any[];
  hotCategories: any[];
  regionDistribution: any[];
  activeEnterprises: any;
  budgetAnalysis: any;
  workDaysAnalysis: any;
}

export default function DemandsStatisticsPage() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<StatisticsData | null>(null);
  const [dimension, setDimension] = useState('day');

  useEffect(() => {
    fetchData();
  }, [dimension]);

  // 获取统计数据
  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await get<StatisticsData>('/statistics/demands', {
        params: { dimension },
      });

      if (response.code === 0) {
        setData(response.data);
      }
    } catch (error) {
      console.error('获取统计数据失败:', error);
      Message.error('获取统计数据失败');
    } finally {
      setLoading(false);
    }
  };

  // 导出数据
  const handleExport = () => {
    Message.info('导出功能开发中...');
  };

  // 趋势图配置
  const getTrendChartOption = () => {
    if (!data) return {};

    return {
      title: {
        text: '需求趋势分析',
        left: 'center',
      },
      tooltip: {
        trigger: 'axis',
      },
      legend: {
        data: ['新增需求', '完成需求', '取消需求'],
        top: 30,
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: data.trends.map((item) => item.date),
      },
      yAxis: {
        type: 'value',
      },
      series: [
        {
          name: '新增需求',
          type: 'line',
          data: data.trends.map((item) => item.newDemands),
          smooth: true,
        },
        {
          name: '完成需求',
          type: 'line',
          data: data.trends.map((item) => item.completedDemands),
          smooth: true,
        },
        {
          name: '取消需求',
          type: 'line',
          data: data.trends.map((item) => item.cancelledDemands),
          smooth: true,
        },
      ],
    };
  };

  // 状态分布饼图配置
  const getStatusPieChartOption = () => {
    if (!data) return {};

    return {
      title: {
        text: '需求状态分布',
        left: 'center',
      },
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b}: {c} ({d}%)',
      },
      legend: {
        orient: 'vertical',
        right: 10,
        top: 'center',
      },
      series: [
        {
          name: '需求状态',
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 10,
            borderColor: '#fff',
            borderWidth: 2,
          },
          label: {
            show: false,
            position: 'center',
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 20,
              fontWeight: 'bold',
            },
          },
          labelLine: {
            show: false,
          },
          data: data.statusDistribution.map((item) => ({
            value: item.count,
            name: item.name,
          })),
        },
      ],
    };
  };

  // 热门类型柱状图配置
  const getCategoryBarChartOption = () => {
    if (!data) return {};

    return {
      title: {
        text: '热门需求类型',
        left: 'center',
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: data.hotCategories.map((item) => item.category),
      },
      yAxis: {
        type: 'value',
      },
      series: [
        {
          name: '需求数量',
          type: 'bar',
          data: data.hotCategories.map((item) => item.count),
          itemStyle: {
            color: '#3491FA',
          },
        },
      ],
    };
  };

  // 地区分布柱状图配置
  const getRegionBarChartOption = () => {
    if (!data) return {};

    return {
      title: {
        text: '地区分布 Top10',
        left: 'center',
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true,
      },
      xAxis: {
        type: 'value',
      },
      yAxis: {
        type: 'category',
        data: data.regionDistribution.map((item) => item.region).reverse(),
      },
      series: [
        {
          name: '需求数量',
          type: 'bar',
          data: data.regionDistribution.map((item) => item.count).reverse(),
          itemStyle: {
            color: '#00D0B6',
          },
        },
      ],
    };
  };

  // 预算分布柱状图配置
  const getBudgetBarChartOption = () => {
    if (!data) return {};

    return {
      title: {
        text: '预算分布',
        left: 'center',
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: data.budgetAnalysis.budgetRanges.map((item: any) => item.range),
        axisLabel: {
          interval: 0,
          rotate: 30,
        },
      },
      yAxis: {
        type: 'value',
      },
      series: [
        {
          name: '需求数量',
          type: 'bar',
          data: data.budgetAnalysis.budgetRanges.map((item: any) => item.count),
          itemStyle: {
            color: '#F77234',
          },
        },
      ],
    };
  };

  // Top企业表格列配置
  const enterpriseColumns = [
    {
      title: '排名',
      dataIndex: 'rank',
      width: 80,
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: '企业名称',
      dataIndex: 'name',
      ellipsis: true,
    },
    {
      title: '需求数',
      dataIndex: 'demandCount',
      sorter: (a: any, b: any) => a.demandCount - b.demandCount,
    },
    {
      title: '交易金额',
      dataIndex: 'totalAmount',
      render: (value: number) => `¥${value.toLocaleString()}`,
      sorter: (a: any, b: any) => a.totalAmount - b.totalAmount,
    },
    {
      title: '完成率',
      dataIndex: 'completionRate',
      render: (value: number) => `${value}%`,
      sorter: (a: any, b: any) => a.completionRate - b.completionRate,
    },
  ];

  if (!data) {
    return <div>加载中...</div>;
  }

  return (
    <div className={styles.container}>
      {/* 操作栏 */}
      <Card className={styles.toolbar}>
        <Space>
          <span>时间维度：</span>
          <Select
            value={dimension}
            onChange={setDimension}
            style={{ width: 150 }}
          >
            <Option value="day">按天</Option>
            <Option value="week">按周</Option>
            <Option value="month">按月</Option>
            <Option value="quarter">按季度</Option>
            <Option value="year">按年</Option>
          </Select>
          <Button icon={<IconRefresh />} onClick={fetchData}>
            刷新
          </Button>
          <Button type="primary" icon={<IconDownload />} onClick={handleExport}>
            导出数据
          </Button>
        </Space>
      </Card>

      {/* 统计概览 */}
      <Row gutter={16} className={styles.statsRow}>
        <Col span={6}>
          <Card>
            <Statistic
              title="需求总数"
              value={data.summary.totalDemands}
              suffix="个"
              styleValue={{ color: '#0fc6c2' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="本期新增"
              value={data.summary.newDemands}
              suffix="个"
              styleValue={{ color: '#165dff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="完成需求"
              value={data.summary.completedDemands}
              suffix="个"
              styleValue={{ color: '#00b42a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="完成率"
              value={data.summary.completionRate}
              suffix="%"
              precision={1}
              styleValue={{ color: '#ff7d00' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={16} className={styles.statsRow}>
        <Col span={6}>
          <Card>
            <Statistic
              title="进行中需求"
              value={data.summary.inProgressDemands}
              suffix="个"
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="取消需求"
              value={data.summary.cancelledDemands}
              suffix="个"
              styleValue={{ color: '#f53f3f' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="平均完成时间"
              value={data.summary.avgCompletionTime}
              suffix="天"
              precision={1}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="平均响应时间"
              value={data.summary.avgResponseTime}
              suffix="小时"
              precision={1}
            />
          </Card>
        </Col>
      </Row>

      {/* 趋势图 */}
      <Card className={styles.chartCard} loading={loading}>
        <ReactECharts option={getTrendChartOption()} style={{ height: 400 }} />
      </Card>

      {/* 状态和类型分布 */}
      <Row gutter={16} className={styles.chartRow}>
        <Col span={12}>
          <Card loading={loading}>
            <ReactECharts option={getStatusPieChartOption()} style={{ height: 400 }} />
          </Card>
        </Col>
        <Col span={12}>
          <Card loading={loading}>
            <ReactECharts option={getCategoryBarChartOption()} style={{ height: 400 }} />
          </Card>
        </Col>
      </Row>

      {/* 地区分布和预算分布 */}
      <Row gutter={16} className={styles.chartRow}>
        <Col span={12}>
          <Card loading={loading}>
            <ReactECharts option={getRegionBarChartOption()} style={{ height: 400 }} />
          </Card>
        </Col>
        <Col span={12}>
          <Card loading={loading}>
            <ReactECharts option={getBudgetBarChartOption()} style={{ height: 400 }} />
          </Card>
        </Col>
      </Row>

      {/* Top活跃企业 */}
      <Card
        title="Top活跃企业"
        className={styles.tableCard}
        loading={loading}
      >
        <Table
          columns={enterpriseColumns}
          data={data.activeEnterprises.topEnterprises}
          pagination={false}
          rowKey="id"
        />
      </Card>
    </div>
  );
}
