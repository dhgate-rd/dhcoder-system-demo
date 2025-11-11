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
  Form,
  InputNumber,
  Checkbox,
} from '@arco-design/web-react';
import {
  IconSearch,
  IconRefresh,
  IconDownload,
  IconEye,
  IconCheck,
  IconEdit,
} from '@arco-design/web-react/icon';
import {
  getSettlements,
  getSettlementStatistics,
  getSettlementDetail,
  settleSingle,
  settleBatch,
  retrySettlement,
  adjustSettlement,
  exportSettlements,
} from '@/lib/api/settlement';
import type {
  Settlement,
  SettlementQueryParams,
  SettlementDetail,
  SettlementStatistics,
  SettlementStatus,
} from '@/types/settlement';
import {
  SettlementStatusText,
  SettlementStatusColor,
} from '@/types/settlement';
import styles from './page.module.css';

const { Row, Col } = Grid;
const { RangePicker } = DatePicker;
const FormItem = Form.Item;

/**
 * 结算管理页面
 */
const SettlementPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [statistics, setStatistics] = useState<SettlementStatistics | null>(
    null
  );
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [selectedRows, setSelectedRows] = useState<Settlement[]>([]);
  const [selectedRowKeys, setSelectedRowKeys] = useState<number[]>([]);

  // 详情抽屉
  const [detailVisible, setDetailVisible] = useState(false);
  const [currentDetail, setCurrentDetail] = useState<SettlementDetail | null>(
    null
  );

  // 调整弹窗
  const [adjustVisible, setAdjustVisible] = useState(false);
  const [adjustForm] = Form.useForm();
  const [adjustingSettlement, setAdjustingSettlement] =
    useState<Settlement | null>(null);

  // 查询条件
  const [queryParams, setQueryParams] = useState<SettlementQueryParams>({
    page: 1,
    limit: 20,
  });

  // 加载数据
  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getSettlements(queryParams);
      setSettlements(data.items);
      setTotal(data.total);
    } catch (error) {
      Message.error('加载结算列表失败');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // 加载统计数据
  const loadStatistics = async () => {
    try {
      const data = await getSettlementStatistics();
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

  // 查看详情
  const handleViewDetail = async (record: Settlement) => {
    try {
      const detail = await getSettlementDetail(record.id);
      setCurrentDetail(detail);
      setDetailVisible(true);
    } catch (error) {
      Message.error('加载详情失败');
      console.error(error);
    }
  };

  // 单笔结算
  const handleSettleSingle = (record: Settlement) => {
    Modal.confirm({
      title: '确认结算',
      content: `确定要结算工人【${record.worker?.name}】的薪酬吗？`,
      onOk: async () => {
        try {
          await settleSingle(record.id);
          Message.success('结算成功');
          loadData();
          loadStatistics();
        } catch (error) {
          Message.error('结算失败');
          console.error(error);
        }
      },
    });
  };

  // 批量结算
  const handleBatchSettle = () => {
    if (selectedRows.length === 0) {
      Message.warning('请至少选择一条记录');
      return;
    }

    Modal.confirm({
      title: '批量结算',
      content: `确定要结算选中的 ${selectedRows.length} 条记录吗？`,
      onOk: async () => {
        try {
          await settleBatch({ settlement_ids: selectedRowKeys });
          Message.success('批量结算成功');
          setSelectedRows([]);
          setSelectedRowKeys([]);
          loadData();
          loadStatistics();
        } catch (error) {
          Message.error('批量结算失败');
          console.error(error);
        }
      },
    });
  };

  // 重试结算
  const handleRetry = (record: Settlement) => {
    Modal.confirm({
      title: '重试结算',
      content: '确定要重新发起结算吗？',
      onOk: async () => {
        try {
          await retrySettlement(record.id);
          Message.success('重试成功');
          loadData();
        } catch (error) {
          Message.error('重试失败');
          console.error(error);
        }
      },
    });
  };

  // 打开调整弹窗
  const handleOpenAdjust = (record: Settlement) => {
    setAdjustingSettlement(record);
    adjustForm.setFieldsValue({
      gross_amount: record.gross_amount,
      tax_amount: record.tax_amount,
      net_amount: record.net_amount,
    });
    setAdjustVisible(true);
  };

  // 提交调整
  const handleSubmitAdjust = async () => {
    try {
      const values = await adjustForm.validate();
      if (!adjustingSettlement) return;

      await adjustSettlement(adjustingSettlement.id, {
        gross_amount: values.gross_amount,
        tax_amount: values.tax_amount,
        remark: values.remark,
      });

      Message.success('调整成功');
      setAdjustVisible(false);
      loadData();
    } catch (error) {
      Message.error('调整失败');
      console.error(error);
    }
  };

  // 导出
  const handleExport = async () => {
    try {
      const blob = await exportSettlements(queryParams);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `结算列表_${new Date().getTime()}.xlsx`;
      a.click();
      window.URL.revokeObjectURL(url);
      Message.success('导出成功');
    } catch (error) {
      Message.error('导出失败');
      console.error(error);
    }
  };

  // 表格列定义
  const columns = [
    {
      title: '结算ID',
      dataIndex: 'id',
      width: 100,
    },
    {
      title: '工人姓名',
      dataIndex: ['worker', 'name'],
      width: 100,
    },
    {
      title: '手机号',
      dataIndex: ['worker', 'phone'],
      width: 120,
    },
    {
      title: '需求标题',
      dataIndex: ['order', 'demand_title'],
      width: 200,
      ellipsis: true,
    },
    {
      title: '应发工资',
      dataIndex: 'gross_amount',
      width: 120,
      render: (value: number) => `¥${(value || 0).toFixed(2)}`,
    },
    {
      title: '个人所得税',
      dataIndex: 'tax_amount',
      width: 120,
      render: (value: number) => (
        <span style={{ color: '#F53F3F' }}>¥{(value || 0).toFixed(2)}</span>
      ),
    },
    {
      title: '实发工资',
      dataIndex: 'net_amount',
      width: 120,
      render: (value: number) => (
        <span style={{ color: '#00B42A', fontWeight: 'bold' }}>
          ¥{(value || 0).toFixed(2)}
        </span>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      render: (status: SettlementStatus) => (
        <Tag color={SettlementStatusColor[status]}>
          {SettlementStatusText[status]}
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
      width: 220,
      fixed: 'right' as const,
      render: (_: any, record: Settlement) => (
        <Space>
          <Button
            type="text"
            size="small"
            icon={<IconEye />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
          {record.status === 0 && (
            <>
              <Button
                type="text"
                size="small"
                status="success"
                icon={<IconCheck />}
                onClick={() => handleSettleSingle(record)}
              >
                结算
              </Button>
              <Button
                type="text"
                size="small"
                icon={<IconEdit />}
                onClick={() => handleOpenAdjust(record)}
              >
                调整
              </Button>
            </>
          )}
          {record.status === 3 && (
            <Button
              type="text"
              size="small"
              status="warning"
              onClick={() => handleRetry(record)}
            >
              重试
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
                title="待结算"
                value={statistics.pending}
                precision={0}
                valueStyle={{ color: '#FF7D00' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="结算成功"
                value={statistics.success}
                precision={0}
                valueStyle={{ color: '#00B42A' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="应发总额"
                value={statistics.total_gross_amount || 0}
                precision={2}
                prefix="¥"
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="实发总额"
                value={statistics.total_net_amount || 0}
                precision={2}
                prefix="¥"
                valueStyle={{ color: '#00B42A' }}
              />
            </Card>
          </Col>
        </Row>
      )}

      {/* 查询表单 */}
      <Card style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input
            placeholder="搜索工人姓名"
            prefix={<IconSearch />}
            style={{ width: 200 }}
            onChange={(value) =>
              handleSearch({ ...queryParams, worker_name: value })
            }
          />
          <Select
            placeholder="结算状态"
            style={{ width: 150 }}
            allowClear
            onChange={(value) =>
              handleSearch({ ...queryParams, status: value })
            }
          >
            <Select.Option value={0}>待结算</Select.Option>
            <Select.Option value={1}>结算中</Select.Option>
            <Select.Option value={2}>结算成功</Select.Option>
            <Select.Option value={3}>结算失败</Select.Option>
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
            icon={<IconCheck />}
            onClick={handleBatchSettle}
            disabled={selectedRows.length === 0}
          >
            批量结算 ({selectedRows.length})
          </Button>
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

      {/* 结算表格 */}
      <Card>
        <Table
          loading={loading}
          columns={columns}
          data={settlements}
          rowSelection={{
            selectedRowKeys,
            onChange: (selectedRowKeys, selectedRows) => {
              setSelectedRowKeys(selectedRowKeys as number[]);
              setSelectedRows(selectedRows as Settlement[]);
            },
            checkboxProps: (record) => ({
              disabled: record.status !== 0,
            }),
          }}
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

      {/* 详情抽屉 */}
      <Drawer
        width={600}
        title="结算详情"
        visible={detailVisible}
        onCancel={() => setDetailVisible(false)}
        footer={null}
      >
        {currentDetail && (
          <div>
            <Card title="基本信息" style={{ marginBottom: 16 }}>
              <Descriptions
                column={1}
                data={[
                  { label: '结算ID', value: currentDetail.id },
                  { label: '工人姓名', value: currentDetail.worker?.name },
                  { label: '手机号', value: currentDetail.worker?.phone },
                  {
                    label: '身份证号',
                    value: currentDetail.worker?.id_card_no,
                  },
                  {
                    label: '结算账户',
                    value: currentDetail.settlement_account,
                  },
                ]}
              />
            </Card>

            <Card title="税务计算" style={{ marginBottom: 16 }}>
              <Descriptions
                column={1}
                data={[
                  {
                    label: '应发工资',
                    value: `¥${currentDetail.tax_calculation.gross_amount.toFixed(2)}`,
                  },
                  {
                    label: '基本减除费用',
                    value: `¥${currentDetail.tax_calculation.basic_deduction.toFixed(2)}`,
                  },
                  {
                    label: '专项扣除',
                    value: `¥${currentDetail.tax_calculation.special_deduction.toFixed(2)}`,
                  },
                  {
                    label: '专项附加扣除',
                    value: `¥${currentDetail.tax_calculation.additional_deduction.toFixed(2)}`,
                  },
                  {
                    label: '应纳税所得额',
                    value: `¥${currentDetail.tax_calculation.taxable_income.toFixed(2)}`,
                  },
                  {
                    label: '适用税率',
                    value: `${currentDetail.tax_calculation.applicable_rate}%`,
                  },
                  {
                    label: '速算扣除数',
                    value: `¥${currentDetail.tax_calculation.quick_deduction.toFixed(2)}`,
                  },
                  {
                    label: '个人所得税',
                    value: (
                      <span style={{ color: '#F53F3F', fontWeight: 'bold' }}>
                        ¥{currentDetail.tax_calculation.tax_amount.toFixed(2)}
                      </span>
                    ),
                  },
                  {
                    label: '实发工资',
                    value: (
                      <span
                        style={{
                          color: '#00B42A',
                          fontWeight: 'bold',
                          fontSize: 18,
                        }}
                      >
                        ¥{currentDetail.tax_calculation.net_amount.toFixed(2)}
                      </span>
                    ),
                  },
                ]}
              />
            </Card>

            {currentDetail.cumulative_income && (
              <Card title="年度累计">
                <Descriptions
                  column={1}
                  data={[
                    {
                      label: '累计收入',
                      value: `¥${currentDetail.cumulative_income.toFixed(2)}`,
                    },
                    {
                      label: '累计个税',
                      value: `¥${currentDetail.cumulative_tax?.toFixed(2)}`,
                    },
                  ]}
                />
              </Card>
            )}
          </div>
        )}
      </Drawer>

      {/* 调整弹窗 */}
      <Modal
        title="调整结算金额"
        visible={adjustVisible}
        onOk={handleSubmitAdjust}
        onCancel={() => setAdjustVisible(false)}
        autoFocus={false}
        focusLock={true}
      >
        <Form form={adjustForm} layout="vertical">
          <FormItem
            label="应发工资"
            field="gross_amount"
            rules={[{ required: true, message: '请输入应发工资' }]}
          >
            <InputNumber
              prefix="¥"
              precision={2}
              min={0}
              style={{ width: '100%' }}
            />
          </FormItem>
          <FormItem
            label="个人所得税"
            field="tax_amount"
            rules={[{ required: true, message: '请输入个人所得税' }]}
          >
            <InputNumber
              prefix="¥"
              precision={2}
              min={0}
              style={{ width: '100%' }}
            />
          </FormItem>
          <FormItem label="实发工资" field="net_amount">
            <InputNumber
              prefix="¥"
              precision={2}
              disabled
              style={{ width: '100%' }}
            />
          </FormItem>
          <FormItem
            label="调整原因"
            field="remark"
            rules={[{ required: true, message: '请输入调整原因' }]}
          >
            <Input.TextArea
              placeholder="请说明调整原因"
              rows={4}
              maxLength={200}
              showWordLimit
            />
          </FormItem>
        </Form>
      </Modal>
    </div>
  );
};

export default SettlementPage;
