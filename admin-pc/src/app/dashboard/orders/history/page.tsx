'use client';

import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Input,
  Select,
  DatePicker,
  Space,
  Tag,
  Message,
  Grid,
} from '@arco-design/web-react';
import {
  IconSearch,
  IconRefresh,
  IconDownload,
  IconEye,
} from '@arco-design/web-react/icon';
import { useRouter } from 'next/navigation';
import {
  getOrders,
  exportOrders,
} from '@/lib/api/order';
import type {
  Order,
  OrderQueryParams,
  OrderStatus,
} from '@/types/order';
import {
  OrderStatusText,
  OrderStatusColor,
} from '@/types/order';
import styles from '../page.module.css';

const { RangePicker } = DatePicker;

/**
 * 历史订单页面
 */
const OrderHistoryPage: React.FC = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // 查询条件（默认只显示已完成和已结算的订单）
  const [queryParams, setQueryParams] = useState<OrderQueryParams>({
    page: 1,
    limit: 20,
    status: 3, // 默认显示已完成的订单
  });

  // 加载数据
  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getOrders(queryParams);
      setOrders(data.items);
      setTotal(data.total);
    } catch (error) {
      Message.error('加载历史订单失败');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [queryParams]);

  // 搜索
  const handleSearch = (values: any) => {
    setQueryParams({
      ...queryParams,
      ...values,
      page: 1,
    });
    setCurrentPage(1);
  };

  // 重置
  const handleReset = () => {
    setQueryParams({
      page: 1,
      limit: 20,
      status: 3,
    });
    setCurrentPage(1);
  };

  // 导出
  const handleExport = async () => {
    try {
      const blob = await exportOrders(queryParams);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `历史订单_${new Date().getTime()}.xlsx`;
      a.click();
      window.URL.revokeObjectURL(url);
      Message.success('导出成功');
    } catch (error) {
      Message.error('导出失败');
      console.error(error);
    }
  };

  // 查看详情
  const handleViewDetail = (record: Order) => {
    router.push(`/dashboard/orders/${record.id}`);
  };

  // 表格列定义
  const columns = [
    {
      title: '订单ID',
      dataIndex: 'id',
      width: 100,
    },
    {
      title: '需求标题',
      dataIndex: ['demand', 'title'],
      width: 200,
      ellipsis: true,
    },
    {
      title: '企业名称',
      dataIndex: ['enterprise', 'name'],
      width: 150,
      ellipsis: true,
    },
    {
      title: '工人姓名',
      dataIndex: ['worker', 'name'],
      width: 100,
    },
    {
      title: '订单金额',
      dataIndex: 'order_amount',
      width: 120,
      render: (value: number) => `¥${value.toFixed(2)}`,
    },
    {
      title: '服务费',
      dataIndex: 'service_fee',
      width: 100,
      render: (value: number) => `¥${value.toFixed(2)}`,
    },
    {
      title: '总金额',
      dataIndex: 'total_amount',
      width: 120,
      render: (value: number) => `¥${value.toFixed(2)}`,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: OrderStatus) => (
        <Tag color={OrderStatusColor[status]}>
          {OrderStatusText[status]}
        </Tag>
      ),
    },
    {
      title: '完成时间',
      dataIndex: 'work_end_time',
      width: 180,
      render: (value: string) => value ? new Date(value).toLocaleString('zh-CN') : '-',
    },
    {
      title: '操作',
      dataIndex: 'actions',
      width: 120,
      fixed: 'right' as const,
      render: (_: any, record: Order) => (
        <Space>
          <Button
            type="text"
            size="small"
            icon={<IconEye />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>历史订单</h2>
      </div>

      {/* 查询表单 */}
      <Card style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input
            placeholder="搜索企业名称"
            prefix={<IconSearch />}
            style={{ width: 200 }}
            onChange={(value) =>
              handleSearch({ ...queryParams, enterprise_name: value })
            }
          />
          <Input
            placeholder="搜索工人姓名"
            prefix={<IconSearch />}
            style={{ width: 200 }}
            onChange={(value) =>
              handleSearch({ ...queryParams, worker_name: value })
            }
          />
          <Select
            placeholder="订单状态"
            style={{ width: 150 }}
            allowClear
            defaultValue={3}
            onChange={(value) =>
              handleSearch({ ...queryParams, status: value })
            }
          >
            <Select.Option value={3}>已完成</Select.Option>
            <Select.Option value={4}>已结算</Select.Option>
            <Select.Option value={6}>已取消</Select.Option>
          </Select>
          <RangePicker
            placeholder={['开始日期', '结束日期']}
            onChange={(dateStrings) =>
              handleSearch({
                ...queryParams,
                start_date: dateStrings[0],
                end_date: dateStrings[1],
              })
            }
          />
          <Button onClick={handleReset}>重置</Button>
          <Button
            type="primary"
            icon={<IconDownload />}
            onClick={handleExport}
          >
            导出
          </Button>
          <Button icon={<IconRefresh />} onClick={loadData}>
            刷新
          </Button>
        </Space>
      </Card>

      {/* 订单表格 */}
      <Card>
        <Table
          loading={loading}
          columns={columns}
          data={orders}
          pagination={{
            total,
            current: currentPage,
            pageSize,
            showTotal: true,
            sizeCanChange: true,
            onChange: (page, pageSize) => {
              setCurrentPage(page);
              setPageSize(pageSize);
              setQueryParams({ ...queryParams, page, limit: pageSize });
            },
          }}
          scroll={{ x: 1500 }}
        />
      </Card>
    </div>
  );
};

export default OrderHistoryPage;
