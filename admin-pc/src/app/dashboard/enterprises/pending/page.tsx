'use client';

import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Input,
  Space,
  Tag,
  Message,
  Modal,
  Form,
  Radio,
  Typography,
  Spin,
} from '@arco-design/web-react';
import {
  IconSearch,
  IconRefresh,
  IconEye,
  IconCheck,
  IconClose,
} from '@arco-design/web-react/icon';
import type { Enterprise } from '@/types';
import { getEnterpriseList, reviewEnterprise } from '@/lib/mockData/enterprises';
import styles from '../enterprises.module.css';

const { Title } = Typography;
const FormItem = Form.Item;

/**
 * 待审核企业页面
 */
const PendingEnterprisesPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<Enterprise[]>([]);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [keyword, setKeyword] = useState('');
  const [selectedEnterprise, setSelectedEnterprise] = useState<Enterprise | null>(null);
  const [detailVisible, setDetailVisible] = useState(false);
  const [reviewVisible, setReviewVisible] = useState(false);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [form] = Form.useForm();

  // 加载数据（只显示待审核状态）
  const loadData = async () => {
    setLoading(true);
    try {
      const response = await getEnterpriseList({
        page: currentPage,
        limit: pageSize,
        keyword,
        status: 0, // 只查询待审核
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
    setCurrentPage(1);
    setTimeout(loadData, 0);
  };

  // 查看详情
  const handleViewDetail = (record: Enterprise) => {
    setSelectedEnterprise(record);
    setDetailVisible(true);
  };

  // 打开审核弹窗
  const handleOpenReview = (record: Enterprise) => {
    setSelectedEnterprise(record);
    setReviewVisible(true);
    form.resetFields();
  };

  // 提交审核
  const handleSubmitReview = async () => {
    try {
      const values = await form.validate();
      setReviewLoading(true);

      await reviewEnterprise({
        id: selectedEnterprise!.id,
        status: values.status,
        remark: values.remark,
      });

      Message.success('审核成功');
      setReviewVisible(false);
      loadData();
    } catch (error) {
      if (error instanceof Error) {
        Message.error(error.message || '审核失败');
      }
      console.error(error);
    } finally {
      setReviewLoading(false);
    }
  };

  // 快捷审核通过
  const handleQuickApprove = async (record: Enterprise) => {
    try {
      await reviewEnterprise({
        id: record.id,
        status: 1,
      });
      Message.success('审核通过');
      loadData();
    } catch (error) {
      Message.error('审核失败');
      console.error(error);
    }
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
      width: 100,
      render: () => <Tag color="orange">待审核</Tag>,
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
      width: 250,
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
          <Button
            type="text"
            size="small"
            status="success"
            icon={<IconCheck />}
            onClick={() => handleQuickApprove(record)}
          >
            通过
          </Button>
          <Button
            type="text"
            size="small"
            status="danger"
            icon={<IconClose />}
            onClick={() => handleOpenReview(record)}
          >
            审核
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className={styles.container}>
      <Card>
        <Title heading={5} style={{ marginBottom: 20 }}>
          待审核企业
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
          scroll={{ x: 1300 }}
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
              <span className={styles.detailLabel}>注册时间：</span>
              <span className={styles.detailValue}>
                {new Date(selectedEnterprise.createdAt).toLocaleString('zh-CN')}
              </span>
            </div>
          </div>
        )}
      </Modal>

      {/* 审核弹窗 */}
      <Modal
        title="企业审核"
        visible={reviewVisible}
        onCancel={() => setReviewVisible(false)}
        onOk={handleSubmitReview}
        confirmLoading={reviewLoading}
        style={{ width: 500 }}
      >
        <Spin loading={reviewLoading}>
          <Form form={form} layout="vertical">
            <FormItem
              label="企业名称"
              style={{ marginBottom: 16 }}
            >
              <div style={{ color: 'var(--color-text-2)' }}>
                {selectedEnterprise?.name}
              </div>
            </FormItem>
            <FormItem
              label="审核结果"
              field="status"
              rules={[{ required: true, message: '请选择审核结果' }]}
            >
              <Radio.Group>
                <Radio value={1}>审核通过</Radio>
                <Radio value={3}>审核不通过</Radio>
              </Radio.Group>
            </FormItem>
            <FormItem
              label="审核意见"
              field="remark"
              rules={[
                {
                  validator: (value, cb) => {
                    const status = form.getFieldValue('status');
                    if (status === 3 && !value) {
                      cb('审核不通过时必须填写原因');
                    } else {
                      cb();
                    }
                  },
                },
              ]}
            >
              <Input.TextArea
                placeholder="请输入审核意见（审核不通过时必填）"
                maxLength={200}
                showWordLimit
                rows={4}
              />
            </FormItem>
          </Form>
        </Spin>
      </Modal>
    </div>
  );
};

export default PendingEnterprisesPage;
