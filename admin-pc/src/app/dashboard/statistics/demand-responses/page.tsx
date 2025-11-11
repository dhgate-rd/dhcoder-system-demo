'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  Grid,
  Statistic,
  Button,
  Table,
  Tag,
  Space,
  Message,
} from '@arco-design/web-react';
import { IconRefresh, IconDownload } from '@arco-design/web-react/icon';
import ReactECharts from 'echarts-for-react';
import { get } from '@/lib/api';
import styles from './demand-responses.module.css';

const { Row, Col } = Grid;

interface ResponseStatisticsData {
  summary: any;
  responseTrends: any[];
  conversionFunnel: any[];
  responseActivity: any;
  topDemands: any[];
  topActiveWorkers: any[];
  responseTimeDistribution: any[];
  abnormalCases: any;
}

export default function DemandResponsesStatisticsPage() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ResponseStatisticsData | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  // 获取统计数据
  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await get<ResponseStatisticsData>('/statistics/demand-responses');

      if (response.code === 0) {
        setData(response.data);
      }
    } catch (error) {
      console.error('获取响应统计数据失败:', error);
      Message.error('获取响应统计数据失败');
    } finally {
      setLoading(false);
    }
  };

  // 导出数据
  const handleExport = () => {
    Message.info('导出功能开发中...');
  };

  // 响应趋势图配置
  const getResponseTrendChartOption = () => {
    if (!data) return {};

    return {
      title: {
        text: '响应趋势分析',
        left: 'center',
      },
      tooltip: {
        trigger: 'axis',
      },
      legend: {
        data: ['新增需求', '总响应数', '确认响应数'],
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
        data: data.responseTrends.map((item) => item.date),
      },
      yAxis: {
        type: 'value',
      },
      series: [
        {
          name: '新增需求',
          type: 'line',
          data: data.responseTrends.map((item) => item.newDemands),
          smooth: true,
        },
        {
          name: '总响应数',
          type: 'line',
          data: data.responseTrends.map((item) => item.totalResponses),
          smooth: true,
        },
        {
          name: '确认响应数',
          type: 'line',
          data: data.responseTrends.map((item) => item.confirmedResponses),
          smooth: true,
        },
      ],
    };
  };

  // 转化漏斗图配置
  const getConversionFunnelOption = () => {
    if (!data) return {};

    return {
      title: {
        text: '响应转化漏斗',
        left: 'center',
      },
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b} : {c} ({d}%)',
      },
      series: [
        {
          name: '转化漏斗',
          type: 'funnel',
          left: '10%',
          top: 60,
          bottom: 60,
          width: '80%',
          min: 0,
          max: 100,
          minSize: '0%',
          maxSize: '100%',
          sort: 'descending',
          gap: 2,
          label: {
            show: true,
            position: 'inside',
            formatter: '{b}: {c}',
          },
          labelLine: {
            length: 10,
            lineStyle: {
              width: 1,
              type: 'solid',
            },
          },
          itemStyle: {
            borderColor: '#fff',
            borderWidth: 1,
          },
          emphasis: {
            label: {
              fontSize: 20,
            },
          },
          data: data.conversionFunnel.map((item) => ({
            value: item.rate,
            name: `${item.stage} (${item.count})`,
          })),
        },
      ],
    };
  };

  // 响应时间分布图配置
  const getResponseTimeChartOption = () => {
    if (!data) return {};

    return {
      title: {
        text: '响应时间分布',
        left: 'center',
      },
      tooltip: {
        trigger: 'item',
      },
      legend: {
        orient: 'vertical',
        right: 10,
        top: 'center',
      },
      series: [
        {
          name: '响应时间',
          type: 'pie',
          radius: '50%',
          data: data.responseTimeDistribution.map((item) => ({
            value: item.count,
            name: item.range,
          })),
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
  };

  // 响应活跃度图配置
  const getActivityChartOption = () => {
    if (!data) return {};

    const activityData = [
      {
        name: '高活跃\n(≥5个响应)',
        value: data.responseActivity.highActivity.count,
      },
      {
        name: '中等活跃\n(2-4个响应)',
        value: data.responseActivity.mediumActivity.count,
      },
      {
        name: '低活跃\n(1个响应)',
        value: data.responseActivity.lowActivity.count,
      },
      {
        name: '无响应',
        value: data.responseActivity.noActivity.count,
      },
    ];

    return {
      title: {
        text: '需求响应活跃度',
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
        data: activityData.map((item) => item.name),
        axisLabel: {
          interval: 0,
        },
      },
      yAxis: {
        type: 'value',
      },
      series: [
        {
          name: '需求数量',
          type: 'bar',
          data: activityData.map((item) => item.value),
          itemStyle: {
            color: (params: any) => {
              const colors = ['#00b42a', '#3491fa', '#f7ba1e', '#f53f3f'];
              return colors[params.dataIndex];
            },
          },
        },
      ],
    };
  };

  // 热门需求表格列
  const demandColumns = [
    {
      title: '排名',
      dataIndex: 'rank',
      width: 80,
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: '需求标题',
      dataIndex: 'title',
      ellipsis: true,
      width: 200,
    },
    {
      title: '企业名称',
      dataIndex: 'enterpriseName',
      ellipsis: true,
      width: 150,
    },
    {
      title: '类型',
      dataIndex: 'category',
      width: 100,
    },
    {
      title: '预算',
      dataIndex: 'budget',
      width: 100,
      render: (value: number) => `¥${value}`,
    },
    {
      title: '响应数',
      dataIndex: 'responseCount',
      width: 100,
      sorter: (a: any, b: any) => a.responseCount - b.responseCount,
    },
    {
      title: '确认数',
      dataIndex: 'confirmedCount',
      width: 100,
      sorter: (a: any, b: any) => a.confirmedCount - b.confirmedCount,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: number) => {
        const statusMap: Record<number, { text: string; color: string }> = {
          1: { text: '待响应', color: 'orange' },
          2: { text: '有响应', color: 'blue' },
          3: { text: '已确认', color: 'cyan' },
          4: { text: '进行中', color: 'purple' },
          5: { text: '已完成', color: 'green' },
          6: { text: '已支付', color: 'green' },
        };
        const info = statusMap[status] || { text: '未知', color: 'gray' };
        return <Tag color={info.color}>{info.text}</Tag>;
      },
    },
  ];

  // 活跃工人表格列
  const workerColumns = [
    {
      title: '排名',
      dataIndex: 'rank',
      width: 80,
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: '工人姓名',
      dataIndex: 'workerName',
      width: 120,
    },
    {
      title: '响应数',
      dataIndex: 'responseCount',
      width: 100,
      sorter: (a: any, b: any) => a.responseCount - b.responseCount,
    },
    {
      title: '确认数',
      dataIndex: 'confirmedCount',
      width: 100,
      sorter: (a: any, b: any) => a.confirmedCount - b.confirmedCount,
    },
    {
      title: '完成数',
      dataIndex: 'completedCount',
      width: 100,
      sorter: (a: any, b: any) => a.completedCount - b.completedCount,
    },
    {
      title: '确认率',
      dataIndex: 'confirmationRate',
      width: 100,
      render: (value: number) => `${value}%`,
      sorter: (a: any, b: any) => a.confirmationRate - b.confirmationRate,
    },
    {
      title: '评分',
      dataIndex: 'rating',
      width: 100,
      render: (value: number) => `${value}⭐`,
      sorter: (a: any, b: any) => a.rating - b.rating,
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
              title="响应总数"
              value={data.summary.totalResponses}
              suffix="个"
              styleValue={{ color: '#165dff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="平均响应数"
              value={data.summary.avgResponsesPerDemand}
              suffix="个/需求"
              precision={2}
              styleValue={{ color: '#00b42a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="响应率"
              value={data.summary.responseRate}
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
              title="确认率"
              value={data.summary.confirmationRate}
              suffix="%"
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
        <Col span={6}>
          <Card>
            <Statistic
              title="无响应需求"
              value={data.abnormalCases.noResponse}
              suffix="个"
              styleValue={{ color: '#f53f3f' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="纠纷案例"
              value={data.abnormalCases.disputeCases}
              suffix="个"
              styleValue={{ color: '#f53f3f' }}
            />
          </Card>
        </Col>
      </Row>

      {/* 响应趋势 */}
      <Card className={styles.chartCard} loading={loading}>
        <ReactECharts option={getResponseTrendChartOption()} style={{ height: 400 }} />
      </Card>

      {/* 转化漏斗和响应时间 */}
      <Row gutter={16} className={styles.chartRow}>
        <Col span={12}>
          <Card loading={loading}>
            <ReactECharts option={getConversionFunnelOption()} style={{ height: 400 }} />
          </Card>
        </Col>
        <Col span={12}>
          <Card loading={loading}>
            <ReactECharts option={getResponseTimeChartOption()} style={{ height: 400 }} />
          </Card>
        </Col>
      </Row>

      {/* 响应活跃度 */}
      <Card className={styles.chartCard} loading={loading}>
        <ReactECharts option={getActivityChartOption()} style={{ height: 350 }} />
      </Card>

      {/* 热门需求 */}
      <Card title="热门需求 Top5" className={styles.tableCard} loading={loading}>
        <Table
          columns={demandColumns}
          data={data.topDemands}
          pagination={false}
          rowKey="id"
          scroll={{ x: 1200 }}
        />
      </Card>

      {/* 活跃工人 */}
      <Card title="活跃工人 Top10" className={styles.tableCard} loading={loading}>
        <Table
          columns={workerColumns}
          data={data.topActiveWorkers}
          pagination={false}
          rowKey="workerId"
        />
      </Card>
    </div>
  );
}
