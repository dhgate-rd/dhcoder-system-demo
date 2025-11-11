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
  Form,
  Descriptions,
  Tag,
  Radio,
} from '@arco-design/web-react';
import {
  IconSearch,
  IconRefresh,
  IconFile,
  IconCheck,
  IconClose,
} from '@arco-design/web-react/icon';
import { get, post, put } from '@/lib/api';
import type {
  Invoice,
  InvoiceQueryParams,
  InvoiceStatus,
  PaginationResponse,
} from '@/types';
import styles from './invoices.module.css';

const FormItem = Form.Item;
const Option = Select.Option;
const RadioGroup = Radio.Group;

export default function InvoicesPage() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<Invoice[]>([]);
  const [total, setTotal] = useState(0);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  });
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [issueModalVisible, setIssueModalVisible] = useState(false);
  const [currentInvoice, setCurrentInvoice] = useState<Invoice | null>(null);
  const [reviewForm] = Form.useForm();
  const [issueForm] = Form.useForm();

  useEffect(() => {
    fetchData();
  }, [pagination.current, pagination.pageSize]);

  // 获取发票列表
  const fetchData = async () => {
    try {
      setLoading(true);
      const params: InvoiceQueryParams = {
        page: pagination.current,
        limit: pagination.pageSize,
      };

      const response = await get<PaginationResponse<Invoice>>('/invoices', { params });

      if (response.code === 0) {
        setData(response.data.items);
        setTotal(response.data.total);
      }
    } catch (error) {
      console.error('获取发票列表失败:', error);
      Message.error('获取发票列表失败');
    } finally {
      setLoading(false);
    }
  };

  // 打开审核弹窗
  const handleOpenReview = (record: Invoice) => {
    setCurrentInvoice(record);
    reviewForm.resetFields();
    setReviewModalVisible(true);
  };

  // 审核发票
  const handleReview = async () => {
    try {
      const values = await reviewForm.validate();
      
      if (!currentInvoice) return;

      const response = await put(`/invoices/${currentInvoice.id}/review`, {
        status: values.approved ? 1 : 4, // 1-待开票, 4-审核不通过
        remark: values.remark,
      });

      if (response.code === 0) {
        Message.success('审核成功');
        setReviewModalVisible(false);
        fetchData();
      } else {
        Message.error(response.message || '审核失败');
      }
    } catch (error) {
      console.error('审核失败:', error);
    }
  };

  // 打开开票弹窗
  const handleOpenIssue = (record: Invoice) => {
    setCurrentInvoice(record);
    issueForm.setFieldsValue({
      invoiceNo: '',
    });
    setIssueModalVisible(true);
  };

  // 开具发票
  const handleIssue = async () => {
    try {
      const values = await issueForm.validate();
      
      if (!currentInvoice) return;

      const response = await post(`/invoices/${currentInvoice.id}/issue`, {
        invoiceNo: values.invoiceNo,
      });

      if (response.code === 0) {
        Message.success('开票成功');
        setIssueModalVisible(false);
        fetchData();
      } else {
        Message.error(response.message || '开票失败');
      }
    } catch (error) {
      console.error('开票失败:', error);
      Message.error('开票失败');
    }
  };

  // 作废发票
  const handleCancel = (record: Invoice) => {
    Modal.confirm({
      title: '确认作废',
      content: '确认要作废该发票吗？',
      onOk: async () => {
        try {
          const response = await put(`/invoices/${record.id}/cancel`);
          
          if (response.code === 0) {
            Message.success('作废成功');
            fetchData();
          } else {
            Message.error(response.message || '作废失败');
          }
        } catch (error) {
          console.error('作废失败:', error);
          Message.error('作废失败');
        }
      },
    });
  };

  // 渲染状态标签
  const renderStatus = (status: InvoiceStatus) => {
    const statusMap = {
      0: { text: '待审核', color: 'orange' },
      1: { text: '待开票', color: 'blue' },
      2: { text: '已开票', color: 'green' },
      3: { text: '已作废', color: 'gray' },
      4: { text: '审核不通过', color: 'red' },
    };
    const info = statusMap[status];
    return <Tag color={info.color}>{info.text}</Tag>;
  };

  // 表格列配置
  const columns = [
    {
      title: '发票ID',
      dataIndex: 'id',
      width: 80,
    },
    {
      title: '企业名称',
      dataIndex: 'enterpriseName',
      width: 200,
    },
    {
      title: '发票号码',
      dataIndex: 'invoiceNo',
      width: 150,
      render: (value: string) => value || '-',
    },
    {
      title: '发票类型',
      dataIndex: 'type',
      width: 100,
      render: (type: number) => (type === 1 ? '普通发票' : '专用发票'),
    },
    {
      title: '金额',
      dataIndex: 'amount',
      width: 120,
      render: (value: number) => `¥${(value || 0).toFixed(2)}`,
    },
    {
      title: '税率',
      dataIndex: 'taxRate',
      width: 80,
      render: (value: number) => `${value || 0}%`,
    },
    {
      title: '税额',
      dataIndex: 'taxAmount',
      width: 100,
      render: (value: number) => `¥${(value || 0).toFixed(2)}`,
    },
    {
      title: '价税合计',
      dataIndex: 'totalAmount',
      width: 120,
      render: (value: number) => (
        <span style={{ color: '#00b42a', fontWeight: 600 }}>¥{(value || 0).toFixed(2)}</span>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 120,
      render: renderStatus,
    },
    {
      title: '申请时间',
      dataIndex: 'createdAt',
      width: 180,
    },
    {
      title: '开票时间',
      dataIndex: 'issuedAt',
      width: 180,
      render: (value: string) => value || '-',
    },
    {
      title: '操作',
      fixed: 'right' as const,
      width: 200,
      render: (_: any, record: Invoice) => (
        <Space>
          {record.status === 0 && (
            <>
              <Button
                type="text"
                size="small"
                status="success"
                onClick={() => handleOpenReview(record)}
              >
                审核
              </Button>
            </>
          )}
          {record.status === 1 && (
            <Button
              type="text"
              size="small"
              status="success"
              onClick={() => handleOpenIssue(record)}
            >
              开票
            </Button>
          )}
          {record.status === 2 && (
            <>
              <Button type="text" size="small" icon={<IconFile />}>
                下载
              </Button>
              <Button
                type="text"
                size="small"
                status="danger"
                onClick={() => handleCancel(record)}
              >
                作废
              </Button>
            </>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div className={styles.container}>
      <Card
        title="发票管理"
        extra={
          <Button icon={<IconRefresh />} onClick={fetchData}>
            刷新
          </Button>
        }
      >
        {/* 搜索区域 */}
        <div className={styles.searchArea}>
          <Space>
            <Input.Search
              placeholder="搜索企业名称/发票号码"
              style={{ width: 260 }}
              allowClear
            />
            <Select placeholder="发票状态" style={{ width: 150 }} allowClear>
              <Option value={0}>待审核</Option>
              <Option value={1}>待开票</Option>
              <Option value={2}>已开票</Option>
              <Option value={3}>已作废</Option>
              <Option value={4}>审核不通过</Option>
            </Select>
            <Select placeholder="发票类型" style={{ width: 150 }} allowClear>
              <Option value={1}>普通发票</Option>
              <Option value={2}>专用发票</Option>
            </Select>
            <Button type="primary" icon={<IconSearch />}>
              搜索
            </Button>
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
          scroll={{ x: 1800 }}
        />
      </Card>

      {/* 审核弹窗 */}
      <Modal
        title="发票审核"
        visible={reviewModalVisible}
        onOk={handleReview}
        onCancel={() => setReviewModalVisible(false)}
        okText="提交审核"
        cancelText="取消"
      >
        {currentInvoice && (
          <div>
            <Descriptions
              column={1}
              data={[
                {
                  label: '企业名称',
                  value: currentInvoice.enterpriseName,
                },
                {
                  label: '发票类型',
                  value: currentInvoice.type === 1 ? '普通发票' : '专用发票',
                },
                {
                  label: '价税合计',
                  value: `¥${(currentInvoice.totalAmount || 0).toFixed(2)}`,
                },
                {
                  label: '申请时间',
                  value: currentInvoice.createdAt,
                },
              ]}
              style={{ marginBottom: 24 }}
            />

            <Form form={reviewForm} layout="vertical">
              <FormItem
                label="审核结果"
                field="approved"
                rules={[{ required: true, message: '请选择审核结果' }]}
              >
                <RadioGroup>
                  <Radio value={true}>通过</Radio>
                  <Radio value={false}>不通过</Radio>
                </RadioGroup>
              </FormItem>

              <FormItem label="备注" field="remark">
                <Input.TextArea placeholder="请输入审核备注" rows={4} />
              </FormItem>
            </Form>
          </div>
        )}
      </Modal>

      {/* 开票弹窗 */}
      <Modal
        title="开具发票"
        visible={issueModalVisible}
        onOk={handleIssue}
        onCancel={() => setIssueModalVisible(false)}
        okText="确认开票"
        cancelText="取消"
      >
        {currentInvoice && (
          <div>
            <Descriptions
              column={1}
              data={[
                {
                  label: '企业名称',
                  value: currentInvoice.enterpriseName,
                },
                {
                  label: '发票类型',
                  value: currentInvoice.type === 1 ? '普通发票' : '专用发票',
                },
                {
                  label: '价税合计',
                  value: `¥${(currentInvoice.totalAmount || 0).toFixed(2)}`,
                },
              ]}
              style={{ marginBottom: 24 }}
            />

            <Form form={issueForm} layout="vertical">
              <FormItem
                label="发票号码"
                field="invoiceNo"
                rules={[{ required: true, message: '请输入发票号码' }]}
              >
                <Input placeholder="请输入发票号码" />
              </FormItem>
            </Form>

            <div className={styles.notice}>
              <p>注意：</p>
              <p>• 发票号码请务必填写准确，开具后不可修改</p>
              <p>• 开具成功后将自动发送给企业</p>
              <p>• 如需作废，请在开具后操作</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
