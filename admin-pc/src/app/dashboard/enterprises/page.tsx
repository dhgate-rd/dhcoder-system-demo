'use client';

import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Input,
  Select,
  Space,
  Tag,
  Message,
  Modal,
  Typography,
  Popconfirm,
} from '@arco-design/web-react';
import {
  IconSearch,
  IconRefresh,
  IconEye,
  IconLock,
  IconUnlock,
  IconDelete,
} from '@arco-design/web-react/icon';
import type { Enterprise } from '@/types';
import { getEnterpriseList, toggleEnterpriseStatus, deleteEnterprise } from '@/lib/mockData/enterprises';
import styles from './enterprises.module.css';

const { Title } = Typography;

/**
 * 企业列表页面
 */
const EnterprisesPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<Enterprise[]>([]);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<number | undefined>(undefined);
  const [selectedEnterprise, setSelectedEnterprise] = useState<Enterprise | null>(null);
  const [detailVisible, setDetailVisible] = useState(false);

  // 加载数据
  const loadData = async () => {
    setLoading(true);
    try {
      const response = await getEnterpriseList({
        page: currentPage,
        limit: pageSize,
        keyword,
        status: statusFilter,
      });
      setData(response.items);
      setTotal(response.total);
    } catch (error) {
      Message.error('加载数据失败');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [currentPage, pageSize]);

  // 搜索处理
  const handleSearch = () => {
    setCurrentPage(1);
    loadData();
  };

  // 重置搜索
  const handleReset = () => {
    setKeyword('');
    setStatusFilter(undefined);
    setCurrentPage(1);
    setTimeout(loadData, 0);
  };

  // 查看详情
  const handleViewDetail = (record: Enterprise) => {
    setSelectedEnterprise(record);
    setDetailVisible(true);
  };

  // 冻结/解冻
  const handleToggleStatus = async (record: Enterprise) => {
    const newStatus = record.status === 1 ? 2 : 1;
    const actionText = newStatus === 2 ? '冻结' : '解冻';
    
    try {
      await toggleEnterpriseStatus({ id: record.id, status: newStatus });
      Message.success(`${actionText}成功`);
      loadData();
    } catch (error) {
      Message.error(`${actionText}失败`);
      console.error(error);
    }
  };

  // 删除企业
  const handleDelete = async (id: number) => {
    try {
      await deleteEnterprise(id);
      Message.success('删除成功');
      loadData();
    } catch (error) {
      Message.error('删除失败');
      console.error(error);
    }
  };

  // 获取状态标签
  const getStatusTag = (status: number) => {
    const statusMap = {
      0: { text: '待审核', color: 'orange' },
      1: { text: '正常', color: 'green' },
      2: { text: '已冻结', color: 'red' },
      3: { text: '审核不通过', color: 'gray' },
    };
    const config = statusMap[status as keyof typeof statusMap];
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  // 表格列定义
  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 80,
    },
    {
      title: '企业名称',
      dataIndex: 'name',
      width: 250,
      ellipsis: true,
    },
    {
      title: '税号',
      dataIndex: 'taxNumber',
      width: 180,
    },
    {
      title: '联系人',
      dataIndex: 'contactPerson',
      width: 100,
    },
    {
      title: '联系电话',
      dataIndex: 'contactPhone',
      width: 130,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 120,
      render: (status: number) => getStatusTag(status),
    },
    {
      title: '注册时间',
      dataIndex: 'createdAt',
      width: 180,
      render: (text: string) => new Date(text).toLocaleString('zh-CN'),
    },
    {
      title: '操作',
      dataIndex: 'actions',
      width: 200,
      fixed: 'right' as const,
      render: (_: any, record: Enterprise) => (
        <Space>
          <Button
            type="text"
            size="small"
            icon={<IconEye />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
          {record.status === 1 && (
            <Button
              type="text"
              size="small"
              status="warning"
              icon={<IconLock />}
              onClick={() => handleToggleStatus(record)}
            >
              冻结
            </Button>
          )}
          {record.status === 2 && (
            <Button
              type="text"
              size="small"
              status="success"
              icon={<IconUnlock />}
              onClick={() => handleToggleStatus(record)}
            >
              解冻
            </Button>
          )}
          <Popconfirm
            title="确定要删除该企业吗？"
            onOk={() => handleDelete(record.id)}
          >
            <Button
              type="text"
              size="small"
              status="danger"
              icon={<IconDelete />}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className={styles.container}>
      <Card>
        <Title heading={5} style={{ marginBottom: 20 }}>
          企业管理
        </Title>

        {/* 搜索区域 */}
        <div className={styles.searchBar}>
          <Space size="medium">
            <Input
              style={{ width: 250 }}
              placeholder="搜索企业名称、税号、联系人"
              value={keyword}
              onChange={setKeyword}
              allowClear
            />
            <Select
              style={{ width: 150 }}
              placeholder="选择状态"
              value={statusFilter}
              onChange={setStatusFilter}
              allowClear
            >
              <Select.Option value={0}>待审核</Select.Option>
              <Select.Option value={1}>正常</Select.Option>
              <Select.Option value={2}>已冻结</Select.Option>
              <Select.Option value={3}>审核不通过</Select.Option>
            </Select>
            <Button type="primary" icon={<IconSearch />} onClick={handleSearch}>
              搜索
            </Button>
            <Button icon={<IconRefresh />} onClick={handleReset}>
              重置
            </Button>
          </Space>
        </div>

        {/* 表格 */}
        <Table
          className={styles.table}
          columns={columns}
          data={data}
          loading={loading}
          rowKey="id"
          scroll={{ x: 1400 }}
          pagination={{
            current: currentPage,
            pageSize: pageSize,
            total: total,
            showTotal: true,
            sizeCanChange: true,
            onChange: (page, pageSize) => {
              setCurrentPage(page);
              setPageSize(pageSize);
            },
          }}
        />
      </Card>

      {/* 详情弹窗 */}
      <Modal
        title="企业详情"
        visible={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
        style={{ width: 600 }}
      >
        {selectedEnterprise && (
          <div className={styles.detailContent}>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>企业名称：</span>
              <span className={styles.detailValue}>{selectedEnterprise.name}</span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>税号：</span>
              <span className={styles.detailValue}>{selectedEnterprise.taxNumber}</span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>注册地址：</span>
              <span className={styles.detailValue}>{selectedEnterprise.address || '-'}</span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>联系人：</span>
              <span className={styles.detailValue}>{selectedEnterprise.contactPerson || '-'}</span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>联系电话：</span>
              <span className={styles.detailValue}>{selectedEnterprise.contactPhone}</span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>状态：</span>
              <span className={styles.detailValue}>
                {getStatusTag(selectedEnterprise.status)}
              </span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>注册时间：</span>
              <span className={styles.detailValue}>
                {new Date(selectedEnterprise.createdAt).toLocaleString('zh-CN')}
              </span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>更新时间：</span>
              <span className={styles.detailValue}>
                {new Date(selectedEnterprise.updatedAt).toLocaleString('zh-CN')}
              </span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default EnterprisesPage;
