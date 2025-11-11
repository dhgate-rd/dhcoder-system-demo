/**
 * 报表模块 Mock 数据
 */

import type { WorkerSalaryReportItem, FinanceReportData, TrendDataPoint } from '@/types';

/**
 * 生成工人薪酬报表数据
 */
export function generateWorkerSalaryData(count: number = 20): WorkerSalaryReportItem[] {
  const data: WorkerSalaryReportItem[] = [];
  
  for (let i = 1; i <= count; i++) {
    const orderCount = Math.floor(Math.random() * 10) + 1;
    const workDays = Math.floor(Math.random() * 20) + 5;
    const grossSalary = workDays * (Math.random() * 200 + 300);
    const tax = grossSalary * 0.1; // 假设税率10%
    const netSalary = grossSalary - tax;
    const yearlyIncome = grossSalary * 12;
    const yearlyTax = tax * 12;

    data.push({
      workerId: i,
      workerName: `张${i}`,
      idCardNo: `11010119900101${String(i).padStart(4, '0')}`,
      phone: `138${String(i).padStart(8, '0')}`,
      orderCount,
      workDays,
      grossSalary: Number(grossSalary.toFixed(2)),
      tax: Number(tax.toFixed(2)),
      netSalary: Number(netSalary.toFixed(2)),
      yearlyIncome: Number(yearlyIncome.toFixed(2)),
      yearlyTax: Number(yearlyTax.toFixed(2)),
    });
  }

  return data;
}

/**
 * 生成趋势数据
 */
function generateTrendData(days: number, baseValue: number, variance: number): TrendDataPoint[] {
  const data: TrendDataPoint[] = [];
  const today = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    const value = baseValue + (Math.random() - 0.5) * variance;

    data.push({
      date: dateStr,
      value: Number(value.toFixed(2)),
    });
  }

  return data;
}

/**
 * 生成财务报表数据
 */
export function generateFinanceReportData(): FinanceReportData {
  const totalRevenue = 500000;
  const serviceRevenue = totalRevenue * 0.05;
  const workerSalary = totalRevenue * 0.70;
  const taxExpense = totalRevenue * 0.10;
  const totalExpense = workerSalary + taxExpense;
  const grossProfit = totalRevenue - totalExpense;
  const netProfit = grossProfit * 0.9;
  const profitMargin = (netProfit / totalRevenue) * 100;

  const totalOrders = 500;
  const completedOrders = 450;
  const averageOrderAmount = totalRevenue / totalOrders;

  return {
    // 收入统计
    totalRevenue: Number(totalRevenue.toFixed(2)),
    serviceRevenue: Number(serviceRevenue.toFixed(2)),

    // 支出统计
    totalExpense: Number(totalExpense.toFixed(2)),
    workerSalary: Number(workerSalary.toFixed(2)),
    taxExpense: Number(taxExpense.toFixed(2)),

    // 利润统计
    grossProfit: Number(grossProfit.toFixed(2)),
    netProfit: Number(netProfit.toFixed(2)),
    profitMargin: Number(profitMargin.toFixed(2)),

    // 订单统计
    totalOrders,
    completedOrders,
    averageOrderAmount: Number(averageOrderAmount.toFixed(2)),

    // 趋势数据
    revenueTrend: generateTrendData(30, 16000, 4000),
    orderTrend: generateTrendData(30, 17, 5),
    profitTrend: generateTrendData(30, 3000, 1000),
  };
}

/**
 * 工人薪酬报表 Mock API
 */
export const workerSalaryReportMock = {
  url: '/api/reports/worker-salary',
  method: 'GET',
  response: () => ({
    code: 0,
    message: 'Success',
    data: {
      items: generateWorkerSalaryData(20),
    },
  }),
};

/**
 * 财务报表 Mock API
 */
export const financeReportMock = {
  url: '/api/reports/finance',
  method: 'GET',
  response: () => ({
    code: 0,
    message: 'Success',
    data: generateFinanceReportData(),
  }),
};

/**
 * 报表导出 Mock API
 */
export const exportReportMock = {
  url: '/api/reports/export',
  method: 'POST',
  response: () => {
    // 返回模拟的 Blob 数据
    const blob = new Blob(['Mock export data'], { type: 'application/vnd.ms-excel' });
    return blob;
  },
};
