/**
 * 发票管理API
 */

import api from '../api';
import type {
  Invoice,
  InvoiceQueryParams,
  InvoiceReviewParams,
  InvoiceIssueParams,
  InvoiceStatistics,
} from '@/types/invoice';
import type { ApiResponse, PaginatedResponse } from '@/types/api';

/**
 * 获取发票列表
 */
export const getInvoices = async (
  params: InvoiceQueryParams
): Promise<PaginatedResponse<Invoice>> => {
  const response = await api.get<ApiResponse<PaginatedResponse<Invoice>>>(
    '/invoices',
    { params }
  );
  return (response as any).data || response;
};

/**
 * 获取发票详情
 */
export const getInvoiceDetail = async (id: number): Promise<Invoice> => {
  const response = await api.get<ApiResponse<Invoice>>(`/invoices/${id}`);
  return (response as any).data || response;
};

/**
 * 获取发票统计
 */
export const getInvoiceStatistics = async (): Promise<InvoiceStatistics> => {
  const response = await api.get<ApiResponse<InvoiceStatistics>>(
    '/invoices/statistics'
  );
  return (response as any).data || response;
};

/**
 * 审核发票
 */
export const reviewInvoice = async (
  params: InvoiceReviewParams
): Promise<void> => {
  await api.post(`/invoices/${params.invoice_id}/review`, params);
};

/**
 * 开具发票
 */
export const issueInvoice = async (
  params: InvoiceIssueParams
): Promise<void> => {
  await api.post(`/invoices/${params.invoice_id}/issue`, params);
};

/**
 * 作废发票
 */
export const voidInvoice = async (id: number, reason: string): Promise<void> => {
  await api.post(`/invoices/${id}/void`, { reason });
};

/**
 * 下载发票
 */
export const downloadInvoice = async (id: number): Promise<Blob> => {
  const response = await api.get(`/invoices/${id}/download`, {
    responseType: 'blob',
  });
  return response.data;
};

/**
 * 批量开具发票
 */
export const batchIssueInvoices = async (
  invoice_ids: number[]
): Promise<void> => {
  await api.post('/invoices/batch-issue', { invoice_ids });
};

/**
 * 导出发票列表
 */
export const exportInvoices = async (
  params: InvoiceQueryParams
): Promise<Blob> => {
  const response = await api.get('/invoices/export', {
    params,
    responseType: 'blob',
  });
  return response.data;
};
