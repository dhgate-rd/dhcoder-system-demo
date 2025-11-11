'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  Card,
  Descriptions,
  Button,
  Space,
  Tag,
  Message,
  Spin,
  Typography,
  Tabs,
  Table,
  Grid,
} from '@arco-design/web-react';
import {
  IconLeft,
  IconEdit,
  IconLock,
  IconUnlock,
} from '@arco-design/web-react/icon';
import type { Enterprise } from '@/types';
import { getEnterpriseDetail, toggleEnterpriseStatus } from '@/lib/mockData/enterprises';
import styles from '../enterprises.module.css';

const { Title } = Typography;
const { Row, Col } = Grid;
const TabPane = Tabs.TabPane;

/**
 * 企业详情页面
 */
const EnterpriseDetailPage: React.FC = () => {
  const router = useRouter();
  const params = useParams();
  const enterpriseId = Number(params.id);
  
  const [loading, setLoading] = useState(false);
  const [enterprise, setEnterprise] = useState<Enterprise | null>(null);

  // 加载企业详情
  const loadDetail = async () => {
    setLoading(true);
    try {
      const data = await getEnterpriseDetail(enterpriseId);
      if (data) {
        setEnterprise(data);
      } else {
        Message.error('企业不存在');
        router.back();
      }
    } catch (error) {
      Message.error('加载数据失败');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (enterpriseId) {
      loadDetail();
    }
  }, [enterpriseId]);

  // 冻结/解冻
  const handleToggleStatus = async () => {
    if (!enterprise) return;
    
    const newStatus = enterprise.status === 1 ? 2 : 1;
    const actionText = newStatus === 2 ? '冻结' : '解冻';
    
    try {
      await toggleEnterpriseStatus({ id: enterprise.id, status: newStatus });
      Message.success(`${actionText}成功`);
      loadDetail();
    } catch (error) {
      Message.error(`${actionText}失败`);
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

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <Spin size={40} />
      </div>
    );
  }

  if (!enterprise) {
    return null;
  }

  return (
    <div className={styles.container}>
      {/* 头部 */}
      <Card style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Space size="large">
            <Button icon={<IconLeft />} onClick={() => router.back()}>
              返回
            </Button>
            <Title heading={5} style={{ margin: 0 }}>
              企业详情
            </Title>
          </Space>
          <Space>
            <Button type="outline" icon={<IconEdit />}>
              编辑
            </Button>
            {enterprise.status === 1 && (
              <Button
                type="outline"
                status="warning"
                icon={<IconLock />}
                onClick={handleToggleStatus}
              >
                冻结
              </Button>
            )}
            {enterprise.status === 2 && (
              <Button
                type="outline"
                status="success"
                icon={<IconUnlock />}
                onClick={handleToggleStatus}
              >
                解冻
              </Button>
            )}
          </Space>
        </div>
      </Card>

      {/* 详情内容 */}
      <Card>
        <Tabs defaultActiveTab="basic">
          <TabPane key="basic" title="基本信息">
            <Descriptions
              column={2}
              data={[
                {
                  label: '企业名称',
                  value: enterprise.name,
                },
                {
                  label: '税号',
                  value: enterprise.taxNumber,
                },
                {
                  label: '注册地址',
                  value: enterprise.address || '-',
                },
                {
                  label: '联系人',
                  value: enterprise.contactPerson || '-',
                },
                {
                  label: '联系电话',
                  value: enterprise.contactPhone,
                },
                {
                  label: '状态',
                  value: getStatusTag(enterprise.status),
                },
                {
                  label: '注册时间',
                  value: new Date(enterprise.createdAt).toLocaleString('zh-CN'),
                },
                {
                  label: '更新时间',
                  value: new Date(enterprise.updatedAt).toLocaleString('zh-CN'),
                },
              ]}
              style={{ marginTop: 20 }}
              labelStyle={{ fontWeight: 'bold' }}
            />
          </TabPane>

          <TabPane key="demands" title="需求记录">
            <div style={{ padding: '20px 0' }}>
              <Table
                columns={[
                  { title: 'ID', dataIndex: 'id', width: 80 },
                  { title: '需求标题', dataIndex: 'title' },
                  { title: '人数', dataIndex: 'workerCount', width: 100 },
                  { title: '预算', dataIndex: 'budget', width: 120 },
                  { title: '状态', dataIndex: 'status', width: 100 },
                  { title: '创建时间', dataIndex: 'createdAt', width: 180 },
                ]}
                data={[]}
                pagination={false}
                noDataElement={
                  <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--color-text-3)' }}>
                    暂无数据
                  </div>
                }
              />
            </div>
          </TabPane>

          <TabPane key="orders" title="订单记录">
            <div style={{ padding: '20px 0' }}>
              <Table
                columns={[
                  { title: '订单ID', dataIndex: 'id', width: 80 },
                  { title: '需求标题', dataIndex: 'demandTitle' },
                  { title: '工人', dataIndex: 'workerName', width: 100 },
                  { title: '金额', dataIndex: 'amount', width: 120 },
                  { title: '状态', dataIndex: 'status', width: 100 },
                  { title: '创建时间', dataIndex: 'createdAt', width: 180 },
                ]}
                data={[]}
                pagination={false}
                noDataElement={
                  <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--color-text-3)' }}>
                    暂无数据
                  </div>
                }
              />
            </div>
          </TabPane>

          <TabPane key="payments" title="支付记录">
            <div style={{ padding: '20px 0' }}>
              <Table
                columns={[
                  { title: '流水号', dataIndex: 'paymentNo', width: 200 },
                  { title: '类型', dataIndex: 'type', width: 100 },
                  { title: '金额', dataIndex: 'amount', width: 120 },
                  { title: '状态', dataIndex: 'status', width: 100 },
                  { title: '时间', dataIndex: 'createdAt', width: 180 },
                ]}
                data={[]}
                pagination={false}
                noDataElement={
                  <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--color-text-3)' }}>
                    暂无数据
                  </div>
                }
              />
            </div>
          </TabPane>

          <TabPane key="invoices" title="发票记录">
            <div style={{ padding: '20px 0' }}>
              <Table
                columns={[
                  { title: '发票号', dataIndex: 'invoiceNo', width: 180 },
                  { title: '金额', dataIndex: 'amount', width: 120 },
                  { title: '类型', dataIndex: 'type', width: 100 },
                  { title: '状态', dataIndex: 'status', width: 100 },
                  { title: '开票时间', dataIndex: 'issuedAt', width: 180 },
                ]}
                data={[]}
                pagination={false}
                noDataElement={
                  <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--color-text-3)' }}>
                    暂无数据
                  </div>
                }
              />
            </div>
          </TabPane>
        </Tabs>
      </Card>

      {/* 统计卡片 */}
      <Row gutter={20} style={{ marginTop: 20 }}>
        <Col span={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 14, color: 'var(--color-text-3)', marginBottom: 8 }}>
                发布需求数
              </div>
              <div style={{ fontSize: 28, fontWeight: 'bold', color: 'rgb(var(--primary-6))' }}>
                0
              </div>
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 14, color: 'var(--color-text-3)', marginBottom: 8 }}>
                完成订单数
              </div>
              <div style={{ fontSize: 28, fontWeight: 'bold', color: 'rgb(var(--green-6))' }}>
                0
              </div>
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 14, color: 'var(--color-text-3)', marginBottom: 8 }}>
                累计支出
              </div>
              <div style={{ fontSize: 28, fontWeight: 'bold', color: 'rgb(var(--orange-6))' }}>
                ¥0
              </div>
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 14, color: 'var(--color-text-3)', marginBottom: 8 }}>
                账户余额
              </div>
              <div style={{ fontSize: 28, fontWeight: 'bold', color: 'rgb(var(--blue-6))' }}>
                ¥0
              </div>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default EnterpriseDetailPage;
