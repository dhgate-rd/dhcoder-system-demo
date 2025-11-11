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
} from '@arco-design/web-react';
import { IconSearch, IconRefresh, IconEye } from '@arco-design/web-react/icon';
import { get, put } from '@/lib/api';
import type { Demand, DemandQueryParams, DemandStatus, PaginationResponse } from '@/types';
import styles from './demands.module.css';

const Option = Select.Option;

export default function DemandsPage() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<Demand[]>([]);
  const [total, setTotal] = useState(0);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  });
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [currentDemand, setCurrentDemand] = useState<Demand | null>(null);
  const [searchParams, setSearchParams] = useState({
    keyword: '',
    status: undefined as number | undefined,
    category: undefined as string | undefined,
  });

  useEffect(() => {
    fetchData();
  }, [pagination.current, pagination.pageSize, searchParams]);

  // 获取需求列表
  const fetchData = async () => {
    try {
      setLoading(true);
      const params: DemandQueryParams = {
        page: pagination.current,
        limit: pagination.pageSize,
        ...searchParams,
      };

      const response = await get<PaginationResponse<Demand>>('/demands', { params });

      if (response.code === 0) {
        setData(response.data.items);
        setTotal(response.data.total);
      }
    } catch (error) {
      console.error('获取需求列表失败:', error);
      Message.error('获取需求列表失败');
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
      status: undefined,
      category: undefined,
    });
    setPagination({ ...pagination, current: 1 });
  };

  // 查看详情
  const handleViewDetail = async (record: Demand) => {
    try {
      const response = await get<Demand>(`/demands/${record.id}`);
      if (response.code === 0) {
        setCurrentDemand(response.data);
        setDetailModalVisible(true);
      }
    } catch (error) {
      console.error('获取需求详情失败:', error);
      Message.error('获取需求详情失败');
    }
  };

  // 渲染状态标签
  const renderStatus = (status: DemandStatus) => {
    const statusMap = {
      0: { text: '草稿', color: 'gray' },
      1: { text: '待响应', color: 'orange' },
      2: { text: '有响应', color: 'blue' },
      3: { text: '已确认', color: 'cyan' },
      4: { text: '进行中', color: 'purple' },
      5: { text: '已完成', color: 'green' },
      6: { text: '已支付', color: 'green' },
      7: { text: '已取消', color: 'red' },
    };
    const info = statusMap[status];
    return <Tag color={info.color}>{info.text}</Tag>;
  };

  // 表格列配置
  const columns = [
    {
      title: '需求ID',
      dataIndex: 'id',
      width: 80,
    },
    {
      title: '需求标题',
      dataIndex: 'title',
      width: 200,
      ellipsis: true,
    },
    {
      title: '企业名称',
      dataIndex: 'enterpriseName',
      width: 150,
    },
    {
      title: '项目类型',
      dataIndex: 'category',
      width: 100,
    },
    {
      title: '用工地址',
      dataIndex: 'address',
      width: 200,
      ellipsis: true,
    },
    {
      title: '需求人数',
      dataIndex: 'workerCount',
      width: 100,
      render: (value: number) => `${value}人`,
    },
    {
      title: '预算',
      dataIndex: 'budget',
      width: 100,
      render: (value: number) => `¥${value}`,
    },
    {
      title: '工作天数',
      dataIndex: 'workDays',
      width: 100,
      render: (value: number) => `${value}天`,
    },
    {
      title: '响应数',
      dataIndex: 'responseCount',
      width: 80,
      render: (value: number) => value || 0,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: renderStatus,
    },
    {
      title: '发布时间',
      dataIndex: 'createdAt',
      width: 180,
    },
    {
      title: '操作',
      fixed: 'right' as const,
      width: 120,
      render: (_: any, record: Demand) => (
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
        title="需求管理"
        extra={
          <Button icon={<IconRefresh />} onClick={fetchData}>
            刷新
          </Button>
        }
      >
        {/* 搜索区域 */}
        <div className={styles.searchArea}>
          <Space wrap>
            <Input
              placeholder="搜索需求标题/企业名称"
              style={{ width: 260 }}
              value={searchParams.keyword}
              onChange={(value) => setSearchParams({ ...searchParams, keyword: value })}
              allowClear
              onPressEnter={handleSearch}
            />
            <Select
              placeholder="需求状态"
              style={{ width: 150 }}
              value={searchParams.status}
              onChange={(value) => setSearchParams({ ...searchParams, status: value })}
              allowClear
            >
              <Option value={1}>待响应</Option>
              <Option value={2}>有响应</Option>
              <Option value={3}>已确认</Option>
              <Option value={4}>进行中</Option>
              <Option value={5}>已完成</Option>
              <Option value={6}>已支付</Option>
              <Option value={7}>已取消</Option>
            </Select>
            <Select
              placeholder="项目类型"
              style={{ width: 150 }}
              value={searchParams.category}
              onChange={(value) => setSearchParams({ ...searchParams, category: value })}
              allowClear
            >
              <Option value="搬运">搬运</Option>
              <Option value="装卸">装卸</Option>
              <Option value="包装">包装</Option>
              <Option value="仓储">仓储</Option>
              <Option value="清洁">清洁</Option>
              <Option value="维修">维修</Option>
              <Option value="其他">其他</Option>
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
          scroll={{ x: 1600 }}
        />
      </Card>

      {/* 详情弹窗 */}
      <Modal
        title="需求详情"
        visible={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={null}
        style={{ width: 800 }}
      >
        {currentDemand && (
          <div className={styles.detailContent}>
            <Descriptions
              column={2}
              data={[
                {
                  label: '需求ID',
                  value: currentDemand.id,
                },
                {
                  label: '状态',
                  value: renderStatus(currentDemand.status),
                },
                {
                  label: '需求标题',
                  value: currentDemand.title,
                  span: 2,
                },
                {
                  label: '企业名称',
                  value: currentDemand.enterpriseName,
                },
                {
                  label: '项目类型',
                  value: currentDemand.category,
                },
                {
                  label: '用工地址',
                  value: currentDemand.address,
                  span: 2,
                },
                {
                  label: '需求人数',
                  value: `${currentDemand.workerCount}人`,
                },
                {
                  label: '预算单价',
                  value: `¥${currentDemand.budget}/天`,
                },
                {
                  label: '工作天数',
                  value: `${currentDemand.workDays}天`,
                },
                {
                  label: '需求到位时间',
                  value: currentDemand.requiredDate,
                },
                {
                  label: '响应数量',
                  value: currentDemand.responseCount || 0,
                },
                {
                  label: '发布时间',
                  value: currentDemand.createdAt,
                },
              ]}
            />

            {currentDemand.description && (
              <div className={styles.description}>
                <h4>需求详述</h4>
                <div dangerouslySetInnerHTML={{ __html: currentDemand.description }} />
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
