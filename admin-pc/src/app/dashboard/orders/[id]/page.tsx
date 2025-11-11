'use client';

import React, { useState, useEffect } from 'react';
import {
  Card,
  Descriptions,
  Tag,
  Timeline,
  Button,
  Space,
  Message,
  Image,
  Grid,
} from '@arco-design/web-react';
import { IconLeft } from '@arco-design/web-react/icon';
import { useRouter, useParams } from 'next/navigation';
import { getOrderDetail } from '@/lib/api/order';
import type { OrderDetail } from '@/types/order';
import {
  OrderStatusText,
  OrderStatusColor,
} from '@/types/order';
import styles from './page.module.css';

const { Row, Col } = Grid;

/**
 * 订单详情页面
 */
const OrderDetailPage: React.FC = () => {
  const router = useRouter();
  const params = useParams();
  const orderId = Number(params.id);
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<OrderDetail | null>(null);

  // 加载订单详情
  const loadOrderDetail = async () => {
    setLoading(true);
    try {
      const data = await getOrderDetail(orderId);
      setOrder(data);
    } catch (error) {
      Message.error('加载订单详情失败');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (orderId) {
      loadOrderDetail();
    }
  }, [orderId]);

  // 返回列表
  const handleBack = () => {
    router.back();
  };

  if (!order) {
    return <div>加载中...</div>;
  }

  return (
    <div className={styles.container}>
      {/* 页面头部 */}
      <div className={styles.header}>
        <Button icon={<IconLeft />} onClick={handleBack}>
          返回
        </Button>
        <h2 className={styles.title}>订单详情 #{order.id}</h2>
      </div>

      <Row gutter={16}>
        <Col span={16}>
          {/* 基本信息 */}
          <Card title="基本信息" style={{ marginBottom: 16 }}>
            <Descriptions
              column={2}
              data={[
                {
                  label: '订单ID',
                  value: order.id,
                },
                {
                  label: '订单状态',
                  value: (
                    <Tag color={OrderStatusColor[order.status]}>
                      {OrderStatusText[order.status]}
                    </Tag>
                  ),
                },
                {
                  label: '需求标题',
                  value: order.demand?.title || '-',
                },
                {
                  label: '需求分类',
                  value: order.demand?.category || '-',
                },
                {
                  label: '企业名称',
                  value: order.enterprise?.name || '-',
                },
                {
                  label: '企业联系电话',
                  value: order.enterprise?.contact_phone || '-',
                },
                {
                  label: '工人姓名',
                  value: order.worker?.name || '-',
                },
                {
                  label: '工人电话',
                  value: order.worker?.phone || '-',
                },
                {
                  label: '创建时间',
                  value: new Date(order.created_at).toLocaleString('zh-CN'),
                },
                {
                  label: '更新时间',
                  value: new Date(order.updated_at).toLocaleString('zh-CN'),
                },
              ]}
            />
          </Card>

          {/* 金额信息 */}
          <Card title="金额信息" style={{ marginBottom: 16 }}>
            <Descriptions
              column={2}
              data={[
                {
                  label: '订单金额',
                  value: `¥${order.order_amount.toFixed(2)}`,
                },
                {
                  label: '平台服务费',
                  value: `¥${order.service_fee.toFixed(2)}`,
                },
                {
                  label: '支付总额',
                  value: (
                    <span style={{ color: '#F53F3F', fontSize: 18, fontWeight: 'bold' }}>
                      ¥{order.total_amount.toFixed(2)}
                    </span>
                  ),
                },
              ]}
            />
          </Card>

          {/* 工作信息 */}
          <Card title="工作信息" style={{ marginBottom: 16 }}>
            <Descriptions
              column={1}
              data={[
                {
                  label: '开始时间',
                  value: order.work_start_time
                    ? new Date(order.work_start_time).toLocaleString('zh-CN')
                    : '-',
                },
                {
                  label: '完成时间',
                  value: order.work_end_time
                    ? new Date(order.work_end_time).toLocaleString('zh-CN')
                    : '-',
                },
                {
                  label: '完成说明',
                  value: order.completion_remark || '-',
                },
              ]}
            />

            {/* 附件图片 */}
            {order.completion_attachments &&
              order.completion_attachments.length > 0 && (
                <div style={{ marginTop: 16 }}>
                  <div style={{ marginBottom: 8, fontWeight: 'bold' }}>
                    完成照片：
                  </div>
                  <Image.PreviewGroup>
                    <Space wrap>
                      {order.completion_attachments.map((url, index) => (
                        <Image
                          key={index}
                          src={url}
                          width={100}
                          height={100}
                          style={{ objectFit: 'cover' }}
                        />
                      ))}
                    </Space>
                  </Image.PreviewGroup>
                </div>
              )}
          </Card>
        </Col>

        <Col span={8}>
          {/* 订单时间线 */}
          <Card title="订单动态">
            <Timeline>
              {order.timeline?.map((item) => (
                <Timeline.Item key={item.id} label={item.created_at}>
                  <div>
                    <div style={{ fontWeight: 'bold' }}>{item.action}</div>
                    <div style={{ color: '#86909C', fontSize: 12 }}>
                      {item.description}
                    </div>
                    {item.operator && (
                      <div style={{ color: '#86909C', fontSize: 12 }}>
                        操作人：{item.operator}
                      </div>
                    )}
                  </div>
                </Timeline.Item>
              ))}
            </Timeline>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default OrderDetailPage;
