'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  DatePicker,
  Select,
  Button,
  Spin,
  Message,
  Tabs,
} from '@arco-design/web-react';
import {
  IconDownload,
  IconCalendar,
  IconRefresh,
} from '@arco-design/web-react/icon';
import api from '@/lib/api';
import * as echarts from 'echarts';

const TabPane = Tabs.TabPane;
const RangePicker = DatePicker.RangePicker;
const Option = Select.Option;

interface ReportData {
  demand_stats: {
    total: number;
    published: number;
    in_progress: number;
    completed: number;
    cancelled: number;
    completion_rate: number;
  };
  worker_stats: {
    total_workers: number;
    by_category: Record<string, number>;
    by_region: Record<string, number>;
    repeat_rate: number;
  };
  expense_stats: {
    total_expense: number;
    worker_payments: number;
    service_fees: number;
    tax_amount: number;
    monthly_trend: Array<{ month: string; amount: number }>;
    by_category: Record<string, number>;
  };
}

export default function EnterpriseReportsPage() {
  const [activeTab, setActiveTab] = useState('demand');
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState<[Date, Date]>();
  const [reportType, setReportType] = useState('monthly');
  const [reportData, setReportData] = useState<ReportData>({
    demand_stats: {
      total: 0,
      published: 0,
      in_progress: 0,
      completed: 0,
      cancelled: 0,
      completion_rate: 0,
    },
    worker_stats: {
      total_workers: 0,
      by_category: {},
      by_region: {},
      repeat_rate: 0,
    },
    expense_stats: {
      total_expense: 0,
      worker_payments: 0,
      service_fees: 0,
      tax_amount: 0,
      monthly_trend: [],
      by_category: {},
    },
  });

  // 加载报表数据
  const loadReportData = async () => {
    setLoading(true);
    try {
      const response = await api.get('/enterprise/reports', {
        params: {
          type: reportType,
          start_date: dateRange?.[0]?.toISOString(),
          end_date: dateRange?.[1]?.toISOString(),
        },
      });
      
      // API 直接返回数据对象
      console.log('报表数据响应:', response);
      setReportData(response);
      
      // 渲染图表
      setTimeout(() => {
        renderCharts(response);
      }, 100);
    } catch (error: any) {
      console.error('加载报表数据失败:', error);
      Message.error(error.response?.data?.message || error.message || '加载失败');
    } finally {
      setLoading(false);
    }
  };

  // 渲染图表
  const renderCharts = (data: ReportData) => {
    // 需求趋势图
    const demandChartDom = document.getElementById('demand-chart');
    if (demandChartDom) {
      const demandChart = echarts.init(demandChartDom);
      demandChart.setOption({
        tooltip: {
          trigger: 'item',
        },
        legend: {
          bottom: 0,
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
            data: [
              { value: data.demand_stats.published, name: '已发布' },
              { value: data.demand_stats.in_progress, name: '进行中' },
              { value: data.demand_stats.completed, name: '已完成' },
              { value: data.demand_stats.cancelled, name: '已取消' },
            ],
          },
        ],
      });
    }

    // 费用趋势图
    const expenseChartDom = document.getElementById('expense-chart');
    if (expenseChartDom) {
      const expenseChart = echarts.init(expenseChartDom);
      expenseChart.setOption({
        tooltip: {
          trigger: 'axis',
        },
        xAxis: {
          type: 'category',
          data: data.expense_stats.monthly_trend.map((item) => item.month),
        },
        yAxis: {
          type: 'value',
          name: '金额（元）',
        },
        series: [
          {
            name: '支出金额',
            data: data.expense_stats.monthly_trend.map((item) => item.amount),
            type: 'line',
            smooth: true,
            lineStyle: {
              width: 3,
            },
            areaStyle: {
              opacity: 0.3,
            },
          },
        ],
      });
    }

    // 按类别统计图
    const categoryChartDom = document.getElementById('category-chart');
    if (categoryChartDom) {
      const categoryChart = echarts.init(categoryChartDom);
      categoryChart.setOption({
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow',
          },
        },
        xAxis: {
          type: 'category',
          data: Object.keys(data.expense_stats.by_category),
        },
        yAxis: {
          type: 'value',
          name: '金额（元）',
        },
        series: [
          {
            name: '支出金额',
            type: 'bar',
            data: Object.values(data.expense_stats.by_category),
            itemStyle: {
              borderRadius: [5, 5, 0, 0],
            },
          },
        ],
      });
    }
  };

  useEffect(() => {
    loadReportData();
  }, [reportType, dateRange]);

  // 导出报表
  const handleExport = async () => {
    try {
      const blob = await api.get('/enterprise/reports/export', {
        params: {
          type: reportType,
          start_date: dateRange?.[0]?.toISOString(),
          end_date: dateRange?.[1]?.toISOString(),
        },
        responseType: 'blob',
      });

      // 创建下载链接
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `report_${reportType}_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      Message.success('导出成功');
    } catch (error: any) {
      console.error('导出报表失败:', error);
      Message.error('导出失败');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 头部 */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="px-4 py-4">
          <h1 className="text-xl font-bold text-gray-800 mb-4">统计报表</h1>

          <div className="flex gap-2 mb-4">
            <Select
              value={reportType}
              onChange={setReportType}
              style={{ width: 120 }}
            >
              <Option value="daily">日报</Option>
              <Option value="weekly">周报</Option>
              <Option value="monthly">月报</Option>
              <Option value="yearly">年报</Option>
            </Select>

            <RangePicker
              value={dateRange}
              onChange={setDateRange}
              placeholder={['开始日期', '结束日期']}
              style={{ flex: 1 }}
            />

            <Button
              icon={<IconRefresh />}
              onClick={loadReportData}
            />

            <Button
              type="primary"
              icon={<IconDownload />}
              onClick={handleExport}
            >
              导出
            </Button>
          </div>

          <Tabs activeTab={activeTab} onChange={setActiveTab}>
            <TabPane key="demand" title="需求统计" />
            <TabPane key="worker" title="用工统计" />
            <TabPane key="expense" title="费用统计" />
          </Tabs>
        </div>
      </div>

      <Spin loading={loading} style={{ display: 'block' }}>
        <div className="p-4">
          {/* 需求统计 */}
          {activeTab === 'demand' && (
            <>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <Card>
                  <div className="text-center">
                    <p className="text-gray-600 text-sm mb-2">总需求数</p>
                    <p className="text-3xl font-bold text-blue-600">
                      {reportData.demand_stats.total}
                    </p>
                  </div>
                </Card>

                <Card>
                  <div className="text-center">
                    <p className="text-gray-600 text-sm mb-2">完成率</p>
                    <p className="text-3xl font-bold text-green-600">
                      {(reportData.demand_stats.completion_rate * 100).toFixed(1)}%
                    </p>
                  </div>
                </Card>
              </div>

              <Card className="mb-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  需求状态分布
                </h3>
                <div id="demand-chart" style={{ height: 300 }} />
              </Card>

              <Card>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  详细数据
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">已发布</span>
                    <span className="text-lg font-semibold">
                      {reportData.demand_stats.published}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">进行中</span>
                    <span className="text-lg font-semibold">
                      {reportData.demand_stats.in_progress}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">已完成</span>
                    <span className="text-lg font-semibold text-green-600">
                      {reportData.demand_stats.completed}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">已取消</span>
                    <span className="text-lg font-semibold text-red-600">
                      {reportData.demand_stats.cancelled}
                    </span>
                  </div>
                </div>
              </Card>
            </>
          )}

          {/* 用工统计 */}
          {activeTab === 'worker' && (
            <>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <Card>
                  <div className="text-center">
                    <p className="text-gray-600 text-sm mb-2">总用工人数</p>
                    <p className="text-3xl font-bold text-blue-600">
                      {reportData.worker_stats.total_workers}
                    </p>
                  </div>
                </Card>

                <Card>
                  <div className="text-center">
                    <p className="text-gray-600 text-sm mb-2">重复使用率</p>
                    <p className="text-3xl font-bold text-green-600">
                      {(reportData.worker_stats.repeat_rate * 100).toFixed(1)}%
                    </p>
                  </div>
                </Card>
              </div>

              <Card className="mb-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  按类别统计
                </h3>
                <div className="space-y-3">
                  {Object.entries(reportData.worker_stats.by_category).map(
                    ([category, count]) => (
                      <div
                        key={category}
                        className="flex justify-between items-center"
                      >
                        <span className="text-gray-600">{category}</span>
                        <span className="text-lg font-semibold">{count}人</span>
                      </div>
                    )
                  )}
                </div>
              </Card>

              <Card>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  按地区统计
                </h3>
                <div className="space-y-3">
                  {Object.entries(reportData.worker_stats.by_region).map(
                    ([region, count]) => (
                      <div
                        key={region}
                        className="flex justify-between items-center"
                      >
                        <span className="text-gray-600">{region}</span>
                        <span className="text-lg font-semibold">{count}人</span>
                      </div>
                    )
                  )}
                </div>
              </Card>
            </>
          )}

          {/* 费用统计 */}
          {activeTab === 'expense' && (
            <>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <Card>
                  <div className="text-center">
                    <p className="text-gray-600 text-sm mb-2">总支出</p>
                    <p className="text-3xl font-bold text-red-600">
                      ¥{reportData.expense_stats.total_expense.toFixed(2)}
                    </p>
                  </div>
                </Card>

                <Card>
                  <div className="text-center">
                    <p className="text-gray-600 text-sm mb-2">工人费用</p>
                    <p className="text-3xl font-bold text-blue-600">
                      ¥{reportData.expense_stats.worker_payments.toFixed(2)}
                    </p>
                  </div>
                </Card>
              </div>

              <Card className="mb-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  费用趋势
                </h3>
                <div id="expense-chart" style={{ height: 300 }} />
              </Card>

              <Card className="mb-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  按类别统计
                </h3>
                <div id="category-chart" style={{ height: 300 }} />
              </Card>

              <Card>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  费用明细
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">工人薪酬</span>
                    <span className="text-lg font-semibold">
                      ¥{reportData.expense_stats.worker_payments.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">平台服务费</span>
                    <span className="text-lg font-semibold">
                      ¥{reportData.expense_stats.service_fees.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">代扣税费</span>
                    <span className="text-lg font-semibold">
                      ¥{reportData.expense_stats.tax_amount.toFixed(2)}
                    </span>
                  </div>
                </div>
              </Card>
            </>
          )}
        </div>
      </Spin>
    </div>
  );
}
