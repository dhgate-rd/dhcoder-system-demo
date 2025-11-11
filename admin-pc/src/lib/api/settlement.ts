/**
 * 结算管理API
 */

import api from '../api';
import type {
  Settlement,
  SettlementQueryParams,
  BatchSettlementParams,
  SettlementDetail,
  SettlementStatistics,
  MonthlySalaryReport,
  MonthlySalaryReportParams,
  TaxCalculation,
} from '@/types/settlement';
import type { ApiResponse, PaginatedResponse } from '@/types/api';

/**
 * 获取结算列表
 */
export const getSettlements = async (
  params: SettlementQueryParams
): Promise<PaginatedResponse<Settlement>> => {
  const response = await api.get<ApiResponse<PaginatedResponse<Settlement>>>(
    '/settlements',
    { params }
  );
  return (response as any).data || response;
};

/**
 * 获取结算详情
 */
export const getSettlementDetail = async (
  id: number
): Promise<SettlementDetail> => {
  const response = await api.get<ApiResponse<SettlementDetail>>(
    `/settlements/${id}`
  );
  return (response as any).data || response;
};

/**
 * 获取结算统计
 */
export const getSettlementStatistics =
  async (): Promise<SettlementStatistics> => {
    const response = await api.get<ApiResponse<SettlementStatistics>>(
      '/settlements/statistics'
    );
    return (response as any).data || response;
  };

/**
 * 计算个税
 */
export const calculateTax = async (
  worker_id: number,
  gross_amount: number
): Promise<TaxCalculation> => {
  const response = await api.post<ApiResponse<TaxCalculation>>(
    '/settlements/calculate-tax',
    { worker_id, gross_amount }
  );
  return (response as any).data || response;
};

/**
 * 单笔结算
 */
export const settleSingle = async (id: number): Promise<void> => {
  await api.post(`/settlements/${id}/settle`);
};

/**
 * 批量结算
 */
export const settleBatch = async (
  params: BatchSettlementParams
): Promise<void> => {
  await api.post('/settlements/batch-settle', params);
};

/**
 * 重试结算
 */
export const retrySettlement = async (id: number): Promise<void> => {
  await api.post(`/settlements/${id}/retry`);
};

/**
 * 手动调整结算金额
 */
export const adjustSettlement = async (
  id: number,
  adjustments: {
    gross_amount?: number;
    tax_amount?: number;
    remark: string;
  }
): Promise<void> => {
  await api.post(`/settlements/${id}/adjust`, adjustments);
};

/**
 * 获取月度薪酬报表
 */
export const getMonthlySalaryReport = async (
  params: MonthlySalaryReportParams
): Promise<MonthlySalaryReport[]> => {
  const response = await api.get<ApiResponse<MonthlySalaryReport[]>>(
    '/settlements/monthly-salary-report',
    { params }
  );
  return (response as any).data || response;
};

/**
 * 导出月度薪酬报表
 */
export const exportMonthlySalaryReport = async (
  params: MonthlySalaryReportParams
): Promise<Blob> => {
  const response = await api.get('/settlements/export-monthly-salary', {
    params,
    responseType: 'blob',
  });
  return response.data;
};

/**
 * 导出结算列表
 */
export const exportSettlements = async (
  params: SettlementQueryParams
): Promise<Blob> => {
  const response = await api.get('/settlements/export', {
    params,
    responseType: 'blob',
  });
  return response.data;
};

/**
 * 生成税务报表
 */
export const generateTaxReport = async (
  year: number,
  month: number
): Promise<Blob> => {
  const response = await api.get('/settlements/tax-report', {
    params: { year, month },
    responseType: 'blob',
  });
  return response.data;
};
