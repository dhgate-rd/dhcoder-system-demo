'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Input,
  Select,
  Space,
  Message,
  Modal,
  Tag,
  Descriptions,
  Badge,
} from '@arco-design/web-react';
import { IconSearch, IconRefresh, IconEye, IconUser } from '@arco-design/web-react/icon';
import { get } from '@/lib/api';
import type { Worker, PaginationResponse } from '@/types';
import styles from './workers.module.css';

const Option = Select.Option;

export default function WorkersPage() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<Worker[]>([]);
  const [total, setTotal] = useState(0);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  });
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [currentWorker, setCurrentWorker] = useState<Worker | null>(null);
  const [searchParams, setSearchParams] = useState({
    keyword: '',
    authStatus: undefined as number | undefined,
    status: undefined as number | undefined,
  });

  useEffect(() => {
    fetchData();
  }, [pagination.current, pagination.pageSize, searchParams]);

  // 获取工人列表
  const fetchData = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.current,
        limit: pagination.pageSize,
        keyword: searchParams.keyword || undefined,
        authStatus: searchParams.authStatus,
        status: searchParams.status,
      };

      const response = await get<PaginationResponse<Worker>>('/workers', { params });

      if (response.code === 0) {
        setData(response.data.items);
        setTotal(response.data.total);
      }
    } catch (error) {
      console.error('获取工人列表失败:', error);
      Message.error('获取工人列表失败');
    } finally {
      setLoading(false);
    }
  };

  // 搜索
  const handleSearch = () => {
    setPagination({ ...pagination, current: 1 });
    fetchData();
  };

  // 重置搜索
  const handleReset = () => {
    setSearchParams({
      keyword: '',
      authStatus: undefined,
      status: undefined,
    });
    setPagination({ ...pagination, current: 1 });
  };

  // 查看详情
  const handleViewDetail = async (record: Worker) => {
    try {
      const response = await get<Worker>(`/workers/${record.id}`);
      if (response.code === 0) {
        setCurrentWorker(response.data);
        setDetailModalVisible(true);
      }
    } catch (error) {
      console.error('获取工人详情失败:', error);
      Message.error('获取工人详情失败');
    }
  };

  // 渲染认证状态标签
  const renderAuthStatus = (status: 0 | 1 | 2 | 3) => {
    const statusMap = {
      0: { text: '未认证', color: 'gray' },
      1: { text: '认证中', color: 'blue' },
      2: { text: '已认证', color: 'green' },
      3: { text: '认证失败', color: 'red' },
    };
    const info = statusMap[status];
    return <Tag color={info.color}>{info.text}</Tag>;
  };

  // 渲染账号状态
  const renderStatus = (status: 1 | 2) => {
    const statusMap = {
      1: { text: '正常', color: 'green' },
      2: { text: '已冻结', color: 'red' },
    };
    const info = statusMap[status];
    return <Badge status={status === 1 ? 'success' : 'error'} text={info.text} />;
  };

  // 渲染评分
  const renderRating = (rating: number) => {
    return (
      <Space>
        <span className={styles.rating}>{rating.toFixed(1)}</span>
        <span className={styles.ratingStars}>{'★'.repeat(Math.floor(rating))}</span>
      </Space>
    );
  };

  // 表格列配置
  const columns = [
    {
      title: '工人ID',
      dataIndex: 'id',
      width: 80,
    },
    {
      title: '姓名',
      dataIndex: 'name',
      width: 100,
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      width: 130,
    },
    {
      title: '身份证号',
      dataIndex: 'idCardNo',
      width: 180,
    },
    {
      title: '认证状态',
      dataIndex: 'authStatus',
      width: 100,
      render: renderAuthStatus,
    },
    {
      title: '综合评分',
      dataIndex: 'rating',
      width: 140,
      render: renderRating,
      sorter: (a: Worker, b: Worker) => a.rating - b.rating,
    },
    {
      title: '完成订单',
      dataIndex: 'completedOrders',
      width: 100,
      render: (value: number) => `${value}单`,
      sorter: (a: Worker, b: Worker) => a.completedOrders - b.completedOrders,
    },
    {
      title: '累计收入',
      dataIndex: 'totalIncome',
      width: 120,
      render: (value: number) => `¥${value.toLocaleString()}`,
      sorter: (a: Worker, b: Worker) => a.totalIncome - b.totalIncome,
    },
    {
      title: '账号状态',
      dataIndex: 'status',
      width: 100,
      render: renderStatus,
    },
    {
      title: '注册时间',
      dataIndex: 'createdAt',
      width: 180,
      render: (value: string) => new Date(value).toLocaleString('zh-CN'),
    },
    {
      title: '操作',
      fixed: 'right' as const,
      width: 120,
      render: (_: any, record: Worker) => (
        <Space>
          <Button
            type="text"
            size="small"
            icon={<IconEye />}
            onClick={() => handleViewDetail(record)}
          >
            查看详情
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className={styles.container}>
      <Card
        title={
          <Space>
            <IconUser />
            <span>工人管理</span>
          </Space>
        }
        extra={
          <Button icon={<IconRefresh />} onClick={fetchData}>
            刷新
          </Button>
        }
      >
        {/* 统计卡片 */}
        <div className={styles.statsRow}>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>工人总数</div>
            <div className={styles.statValue}>{total}</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>已认证工人</div>
            <div className={styles.statValue}>
              {data.filter((w) => w.authStatus === 2).length}
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>活跃工人</div>
            <div className={styles.statValue}>
              {data.filter((w) => w.status === 1 && w.completedOrders > 0).length}
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>认证中</div>
            <div className={styles.statValue}>
              {data.filter((w) => w.authStatus === 1).length}
            </div>
          </div>
        </div>

        {/* 搜索区域 */}
        <div className={styles.searchArea}>
          <Space wrap>
            <Input
              placeholder="搜索姓名/手机号"
              style={{ width: 260 }}
              value={searchParams.keyword}
              onChange={(value) => setSearchParams({ ...searchParams, keyword: value })}
              allowClear
              onPressEnter={handleSearch}
            />
            <Select
              placeholder="认证状态"
              style={{ width: 150 }}
              value={searchParams.authStatus}
              onChange={(value) => setSearchParams({ ...searchParams, authStatus: value })}
              allowClear
            >
              <Option value={0}>未认证</Option>
              <Option value={1}>认证中</Option>
              <Option value={2}>已认证</Option>
              <Option value={3}>认证失败</Option>
            </Select>
            <Select
              placeholder="账号状态"
              style={{ width: 150 }}
              value={searchParams.status}
              onChange={(value) => setSearchParams({ ...searchParams, status: value })}
              allowClear
            >
              <Option value={1}>正常</Option>
              <Option value={2}>已冻结</Option>
            </Select>
            <Button type="primary" icon={<IconSearch />} onClick={handleSearch}>
              搜索
            </Button>
            <Button onClick={handleReset}>重置</Button>
          </Space>
        </div>

        {/* 表格 */}
        <Table
          columns={columns}
          data={data}
          loading={loading}
          rowKey="id"
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total,
            showTotal: true,
            showJumper: true,
            sizeCanChange: true,
            onChange: (current, pageSize) => {
              setPagination({ current, pageSize });
            },
          }}
          scroll={{ x: 1400 }}
        />
      </Card>

      {/* 详情弹窗 */}
      <Modal
        title="工人详情"
        visible={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={null}
        style={{ width: 800 }}
      >
        {currentWorker && (
          <div className={styles.detailContent}>
            <Descriptions
              column={2}
              data={[
                {
                  label: '工人ID',
                  value: currentWorker.id,
                },
                {
                  label: '账号状态',
                  value: renderStatus(currentWorker.status),
                },
                {
                  label: '姓名',
                  value: currentWorker.name,
                },
                {
                  label: '手机号',
                  value: currentWorker.phone,
                },
                {
                  label: '身份证号',
                  value: currentWorker.idCardNo,
                },
                {
                  label: '认证状态',
                  value: renderAuthStatus(currentWorker.authStatus),
                },
                {
                  label: '综合评分',
                  value: renderRating(currentWorker.rating),
                },
                {
                  label: '完成订单数',
                  value: `${currentWorker.completedOrders}单`,
                },
                {
                  label: '累计收入',
                  value: `¥${currentWorker.totalIncome.toLocaleString()}`,
                  span: 2,
                },
                {
                  label: '注册时间',
                  value: new Date(currentWorker.createdAt).toLocaleString('zh-CN'),
                },
                {
                  label: '最近更新',
                  value: new Date(currentWorker.updatedAt).toLocaleString('zh-CN'),
                },
              ]}
            />

            {/* 操作按钮区域 */}
            <div className={styles.actionArea}>
              <Space>
                {currentWorker.status === 1 ? (
                  <Button type="outline" status="danger">
                    冻结账号
                  </Button>
                ) : (
                  <Button type="outline" status="success">
                    解冻账号
                  </Button>
                )}
                {currentWorker.authStatus === 1 && (
                  <>
                    <Button type="primary">通过认证</Button>
                    <Button type="outline" status="danger">
                      拒绝认证
                    </Button>
                  </>
                )}
              </Space>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
