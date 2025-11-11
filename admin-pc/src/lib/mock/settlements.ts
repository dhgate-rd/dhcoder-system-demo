/**
 * 结算模拟数据
 */

import type {
  Settlement,
  SettlementDetail,
  SettlementStatistics,
  TaxCalculation,
} from '@/types/settlement';
import { SettlementStatus, TAX_BRACKETS } from '@/types/settlement';

/**
 * 计算个人所得税
 */
const calculateTax = (grossAmount: number, cumulativeIncome: number = 0): TaxCalculation => {
  const basicDeduction = 5000;
  const specialDeduction = 0;
  const additionalDeduction = 0;
  
  const taxableIncome = cumulativeIncome + grossAmount - basicDeduction - specialDeduction - additionalDeduction;
  
  let rate = 0;
  let quickDeduction = 0;
  
  for (const bracket of TAX_BRACKETS) {
    if (taxableIncome > bracket.min && (bracket.max === null || taxableIncome <= bracket.max)) {
      rate = bracket.rate;
      quickDeduction = bracket.deduction;
      break;
    }
  }
  
  const taxAmount = Math.max(0, taxableIncome * (rate / 100) - quickDeduction);
  const netAmount = grossAmount - taxAmount;
  
  return {
    gross_amount: grossAmount,
    basic_deduction: basicDeduction,
    special_deduction: specialDeduction,
    additional_deduction: additionalDeduction,
    taxable_income: Math.max(0, taxableIncome),
    applicable_rate: rate,
    quick_deduction: quickDeduction,
    tax_amount: taxAmount,
    net_amount: netAmount,
  };
};

/**
 * 生成模拟结算数据
 */
export const generateMockSettlements = (count: number = 20): Settlement[] => {
  const settlements: Settlement[] = [];
  
  const statuses = [
    SettlementStatus.PENDING,
    SettlementStatus.PROCESSING,
    SettlementStatus.SUCCESS,
    SettlementStatus.FAILED,
  ];
  
  const workers = [
    { id: 1, name: '张三', phone: '13900139001', id_card_no: '310101199001011234' },
    { id: 2, name: '李四', phone: '13900139002', id_card_no: '110101199002021234' },
    { id: 3, name: '王五', phone: '13900139003', id_card_no: '440101199003031234' },
    { id: 4, name: '赵六', phone: '13900139004', id_card_no: '440301199004041234' },
    { id: 5, name: '钱七', phone: '13900139005', id_card_no: '330101199005051234' },
  ];
  
  const demands = [
    '仓库货物搬运',
    '装卸货物10吨',
    '包装产品500件',
    '清理仓库',
    '货物分拣',
  ];
  
  const accounts = [
    '6222021234567890123',
    '6228481234567890123',
    '6225881234567890123',
    'zhangsan@alipay.com',
    'lisi@alipay.com',
  ];
  
  for (let i = 1; i <= count; i++) {
    const worker = workers[Math.floor(Math.random() * workers.length)];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const demandTitle = demands[Math.floor(Math.random() * demands.length)];
    const account = accounts[Math.floor(Math.random() * accounts.length)];
    
    const grossAmount = Math.floor(Math.random() * 8000) + 2000;
    const cumulativeIncome = Math.floor(Math.random() * 50000);
    const taxCalc = calculateTax(grossAmount, cumulativeIncome);
    
    const createdDate = new Date();
    createdDate.setDate(createdDate.getDate() - Math.floor(Math.random() * 30));
    
    const settlement: Settlement = {
      id: i,
      order_id: 100 + i,
      worker_id: worker.id,
      gross_amount: grossAmount,
      tax_amount: taxCalc.tax_amount,
      net_amount: taxCalc.net_amount,
      status,
      settlement_account: account,
      payment_no: status === SettlementStatus.SUCCESS 
        ? `PAY${createdDate.getFullYear()}${String(createdDate.getMonth() + 1).padStart(2, '0')}${String(i).padStart(8, '0')}`
        : undefined,
      failed_reason: status === SettlementStatus.FAILED 
        ? '账户信息错误，转账失败'
        : undefined,
      retry_count: status === SettlementStatus.FAILED ? Math.floor(Math.random() * 3) : 0,
      created_at: createdDate.toISOString(),
      settled_at: status === SettlementStatus.SUCCESS 
        ? new Date(createdDate.getTime() + 86400000 * 2).toISOString()
        : undefined,
      order: {
        id: 100 + i,
        demand_id: i,
        demand_title: demandTitle,
      },
      worker: {
        ...worker,
        id_card_no: worker.id_card_no.replace(/^(.{6})(?:\d+)(.{4})$/, '$1******$2'),
      },
      cumulative_income: cumulativeIncome,
      cumulative_tax: Math.floor(cumulativeIncome * 0.1),
    };
    
    settlements.push(settlement);
  }
  
  return settlements.sort((a, b) => 
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
};

/**
 * 生成模拟结算详情
 */
export const generateMockSettlementDetail = (id: number): SettlementDetail => {
  const settlements = generateMockSettlements(1);
  const settlement = settlements[0];
  settlement.id = id;
  
  const taxCalculation = calculateTax(
    settlement.gross_amount,
    settlement.cumulative_income || 0
  );
  
  return {
    ...settlement,
    tax_calculation: taxCalculation,
  };
};

/**
 * 生成模拟结算统计
 */
export const generateMockSettlementStatistics = (): SettlementStatistics => {
  return {
    total: 256,
    pending: 45,
    processing: 12,
    success: 186,
    failed: 13,
    total_gross_amount: 1258600.00,
    total_tax_amount: 125860.00,
    total_net_amount: 1132740.00,
  };
};

/**
 * Mock结算数据
 */
export const mockSettlements = generateMockSettlements(50);
export const mockSettlementStatistics = generateMockSettlementStatistics();
