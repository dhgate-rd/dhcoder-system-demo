/**
 * 发票模拟数据
 */

import type { Invoice, InvoiceStatistics } from '@/types/invoice';
import { InvoiceStatus, InvoiceType } from '@/types/invoice';

/**
 * 生成模拟发票数据
 */
export const generateMockInvoices = (count: number = 20): Invoice[] => {
  const invoices: Invoice[] = [];
  
  const statuses = [
    InvoiceStatus.PENDING,
    InvoiceStatus.APPROVED,
    InvoiceStatus.ISSUED,
    InvoiceStatus.VOIDED,
    InvoiceStatus.REJECTED,
  ];
  
  const types = [InvoiceType.NORMAL, InvoiceType.SPECIAL];
  
  const enterprises = [
    {
      id: 1,
      name: '上海物流有限公司',
      tax_number: '91310115MA1K3B0B3G',
      address: '上海市浦东新区张江高科技园区',
      contact_phone: '021-12345678',
    },
    {
      id: 2,
      name: '北京快递公司',
      tax_number: '91110108MA1K4C1C4H',
      address: '北京市海淀区中关村大街1号',
      contact_phone: '010-87654321',
    },
    {
      id: 3,
      name: '广州仓储服务',
      tax_number: '91440101MA5K5D2D5I',
      address: '广州市天河区珠江新城',
      contact_phone: '020-23456789',
    },
    {
      id: 4,
      name: '深圳搬运公司',
      tax_number: '91440300MA6K6E3E6J',
      address: '深圳市南山区科技园',
      contact_phone: '0755-34567890',
    },
    {
      id: 5,
      name: '杭州装卸服务',
      tax_number: '91330100MA7K7F4F7K',
      address: '杭州市西湖区文三路',
      contact_phone: '0571-45678901',
    },
  ];
  
  for (let i = 1; i <= count; i++) {
    const enterprise = enterprises[Math.floor(Math.random() * enterprises.length)];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const type = types[Math.floor(Math.random() * types.length)];
    
    const amount = Math.floor(Math.random() * 50000) + 10000;
    const tax_rate = type === InvoiceType.SPECIAL ? 13 : 6;
    const tax_amount = (amount * tax_rate) / 100;
    const total_amount = amount + tax_amount;
    
    const createdDate = new Date();
    createdDate.setDate(createdDate.getDate() - Math.floor(Math.random() * 60));
    
    const invoice: Invoice = {
      id: i,
      enterprise_id: enterprise.id,
      invoice_no: status === InvoiceStatus.ISSUED 
        ? `INV${createdDate.getFullYear()}${String(createdDate.getMonth() + 1).padStart(2, '0')}${String(i).padStart(6, '0')}`
        : undefined,
      amount,
      tax_rate,
      tax_amount,
      total_amount,
      type,
      content: '人力资源服务费',
      status,
      created_at: createdDate.toISOString(),
      issued_at: status === InvoiceStatus.ISSUED 
        ? new Date(createdDate.getTime() + 86400000 * 2).toISOString()
        : undefined,
      enterprise,
      review_remark: status === InvoiceStatus.REJECTED 
        ? '企业信息不完整，请补充后重新申请'
        : undefined,
      reviewer: status >= InvoiceStatus.APPROVED ? '管理员' : undefined,
      reviewed_at: status >= InvoiceStatus.APPROVED 
        ? new Date(createdDate.getTime() + 86400000).toISOString()
        : undefined,
    };
    
    invoices.push(invoice);
  }
  
  return invoices.sort((a, b) => 
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
};

/**
 * 生成模拟发票统计
 */
export const generateMockInvoiceStatistics = (): InvoiceStatistics => {
  return {
    total: 156,
    pending: 23,
    approved: 15,
    issued: 98,
    rejected: 12,
    total_amount: 4586000.50,
  };
};

/**
 * Mock发票数据
 */
export const mockInvoices = generateMockInvoices(50);
export const mockInvoiceStatistics = generateMockInvoiceStatistics();
