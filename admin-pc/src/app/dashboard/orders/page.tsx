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
  Modal,
  Message,
  Statistic,
  Grid,
  Drawer,
  Descriptions,
  Timeline,
} from '@arco-design/web-react';
import {
  IconSearch,
  IconRefresh,
  IconDownload,
  IconEye,
  IconEdit,
} from '@arco-design/web-react/icon';
import { useRouter } from 'next/navigation';
import {
  getOrders,
  getOrderStatistics,
  exportOrders,
  interveneOrder,
} from '@/lib/api/order';
import type {
  Order,
  OrderQueryParams,
  OrderStatistics,
  OrderStatus,
} from '@/types/order';
import {
  OrderStatusText,
  OrderStatusColor,
} from '@/types/order';
import styles from './page.module.css';

const { Row, Col } = Grid;
const { RangePicker } = DatePicker;

/**
 * 订单管理页面
 */
const OrdersPage: React.FC = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [statistics, setStatistics] = useState<OrderStatistics | null>(null);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [drawerVisible, setDrawerVisible] = useState(false);

  // 查询条件
  const [queryParams, setQueryParams] = useState<OrderQueryParams>({
    page: 1,
    limit: 20,
  });

  // 加载数据
  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getOrders(queryParams);
      setOrders(data.items);
      setTotal(data.total);
    } catch (error) {
      Message.error('加载订单列表失败');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // 加载统计数据
  const loadStatistics = async () => {
    try {
      const data = await getOrderStatistics();
      setStatistics(data);
    } catch (error) {
      console.error('加载统计数据失败:', error);
    }
  };

  useEffect(() => {
    loadData();
    loadStatistics();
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
      a.download = `订单列表_${new Date().getTime()}.xlsx`;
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

  // 人工干预
  const handleIntervene = (record: Order) => {
    Modal.confirm({
      title: '人工干预',
      content: '确定要对此订单进行人工干预吗？',
      onOk: async () => {
        try {
          await interveneOrder(record.id, 'manual_check', '人工干预处理');
          Message.success('操作成功');
          loadData();
        } catch (error) {
          Message.error('操作失败');
          console.error(error);
        }
      },
    });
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
      title: '创建时间',
      dataIndex: 'created_at',
      width: 180,
      render: (value: string) => new Date(value).toLocaleString('zh-CN'),
    },
    {
      title: '操作',
      dataIndex: 'actions',
      width: 180,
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
          {record.status === 5 && (
            <Button
              type="text"
              size="small"
              status="warning"
              icon={<IconEdit />}
              onClick={() => handleIntervene(record)}
            >
              干预
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div className={styles.container}>
      {/* 统计卡片 */}
      {statistics && (
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={6}>
            <Card>
              <Statistic
                title="订单总数"
                value={statistics.total}
                precision={0}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="进行中"
                value={statistics.in_progress}
                precision={0}
                valueStyle={{ color: '#4A90E2' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="已完成"
                value={statistics.completed}
                precision={0}
                valueStyle={{ color: '#52C41A' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="订单总金额"
                value={statistics.total_amount}
                precision={2}
                prefix="¥"
              />
            </Card>
          </Col>
        </Row>
      )}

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
            onChange={(value) =>
              handleSearch({ ...queryParams, status: value })
            }
          >
            <Select.Option value={1}>进行中</Select.Option>
            <Select.Option value={2}>待验收</Select.Option>
            <Select.Option value={3}>已完成</Select.Option>
            <Select.Option value={4}>已结算</Select.Option>
            <Select.Option value={5}>申诉中</Select.Option>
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

export default OrdersPage;
