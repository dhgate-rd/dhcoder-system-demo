/**
 * 订单模拟数据
 */

import type { Order, OrderDetail, OrderStatistics } from '@/types/order';
import { OrderStatus } from '@/types/order';

/**
 * 生成模拟订单数据
 */
export const generateMockOrders = (count: number = 20): Order[] => {
  const orders: Order[] = [];
  
  const statuses = [
    OrderStatus.IN_PROGRESS,
    OrderStatus.PENDING_REVIEW,
    OrderStatus.COMPLETED,
    OrderStatus.SETTLED,
    OrderStatus.DISPUTED,
    OrderStatus.CANCELLED,
  ];
  
  const enterprises = [
    { id: 1, name: '上海物流有限公司', phone: '13800138001' },
    { id: 2, name: '北京快递公司', phone: '13800138002' },
    { id: 3, name: '广州仓储服务', phone: '13800138003' },
    { id: 4, name: '深圳搬运公司', phone: '13800138004' },
    { id: 5, name: '杭州装卸服务', phone: '13800138005' },
  ];
  
  const workers = [
    { id: 1, name: '张三', phone: '13900139001' },
    { id: 2, name: '李四', phone: '13900139002' },
    { id: 3, name: '王五', phone: '13900139003' },
    { id: 4, name: '赵六', phone: '13900139004' },
    { id: 5, name: '钱七', phone: '13900139005' },
  ];
  
  const demands = [
    { id: 1, title: '仓库货物搬运', category: '搬运' },
    { id: 2, title: '装卸货物10吨', category: '装卸' },
    { id: 3, title: '包装产品500件', category: '包装' },
    { id: 4, title: '清理仓库', category: '清洁' },
    { id: 5, title: '货物分拣', category: '分拣' },
  ];
  
  for (let i = 1; i <= count; i++) {
    const enterprise = enterprises[Math.floor(Math.random() * enterprises.length)];
    const worker = workers[Math.floor(Math.random() * workers.length)];
    const demand = demands[Math.floor(Math.random() * demands.length)];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    
    const orderAmount = Math.floor(Math.random() * 5000) + 1000;
    const serviceFee = orderAmount * 0.05;
    
    const createdDate = new Date();
    createdDate.setDate(createdDate.getDate() - Math.floor(Math.random() * 30));
    
    orders.push({
      id: i,
      demand_id: demand.id,
      worker_id: worker.id,
      enterprise_id: enterprise.id,
      order_amount: orderAmount,
      service_fee: serviceFee,
      total_amount: orderAmount + serviceFee,
      status,
      work_start_time: status >= OrderStatus.IN_PROGRESS 
        ? createdDate.toISOString() 
        : undefined,
      work_end_time: status >= OrderStatus.COMPLETED 
        ? new Date(createdDate.getTime() + 86400000 * 3).toISOString() 
        : undefined,
      completion_remark: status >= OrderStatus.COMPLETED 
        ? '工作已按时完成，质量良好。' 
        : undefined,
      completion_attachments: status >= OrderStatus.COMPLETED 
        ? [
            'https://via.placeholder.com/400x300/4A90E2/FFFFFF?text=Photo1',
            'https://via.placeholder.com/400x300/00B42A/FFFFFF?text=Photo2',
            'https://via.placeholder.com/400x300/F53F3F/FFFFFF?text=Photo3',
          ] 
        : undefined,
      created_at: createdDate.toISOString(),
      updated_at: createdDate.toISOString(),
      demand,
      worker,
      enterprise,
    });
  }
  
  return orders.sort((a, b) => 
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
};

/**
 * 生成模拟订单详情
 */
export const generateMockOrderDetail = (id: number): OrderDetail => {
  const orders = generateMockOrders(1);
  const order = orders[0];
  order.id = id;
  
  return {
    ...order,
    timeline: [
      {
        id: 1,
        order_id: id,
        action: '订单创建',
        description: '企业发布需求，工人响应并被确认',
        operator: '系统',
        created_at: order.created_at,
      },
      {
        id: 2,
        order_id: id,
        action: '工作开始',
        description: '工人开始工作',
        operator: order.worker?.name || '工人',
        created_at: order.work_start_time || order.created_at,
      },
      ...(order.status >= OrderStatus.COMPLETED ? [{
        id: 3,
        order_id: id,
        action: '提交完成',
        description: '工人提交工作完成情况',
        operator: order.worker?.name || '工人',
        created_at: order.work_end_time || order.created_at,
      }] : []),
      ...(order.status >= OrderStatus.COMPLETED ? [{
        id: 4,
        order_id: id,
        action: '企业验收',
        description: '企业确认工作完成',
        operator: order.enterprise?.name || '企业',
        created_at: order.work_end_time || order.created_at,
      }] : []),
      ...(order.status >= OrderStatus.SETTLED ? [{
        id: 5,
        order_id: id,
        action: '薪酬结算',
        description: '平台完成薪酬结算',
        operator: '系统',
        created_at: new Date().toISOString(),
      }] : []),
    ],
  };
};

/**
 * 生成模拟订单统计
 */
export const generateMockOrderStatistics = (): OrderStatistics => {
  return {
    total: 156,
    in_progress: 23,
    pending_review: 15,
    completed: 98,
    settled: 85,
    disputed: 3,
    total_amount: 458600.50,
    total_service_fee: 22930.03,
  };
};

/**
 * Mock订单数据
 */
export const mockOrders = generateMockOrders(50);
export const mockOrderStatistics = generateMockOrderStatistics();
