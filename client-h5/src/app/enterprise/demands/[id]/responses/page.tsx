'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  Card,
  Button,
  Tag,
  Avatar,
  Empty,
  Message,
  Modal,
  Spin,
  Rate,
} from '@arco-design/web-react';
import {
  IconLeft,
  IconUser,
  IconPhone,
  IconCheckCircle,
  IconCloseCircle,
} from '@arco-design/web-react/icon';
import api from '@/lib/api';

interface WorkerResponse {
  id: string;
  worker_id: string;
  worker_name: string;
  worker_avatar: string;
  worker_rating: number;
  worker_completed_orders: number;
  phone: string;
  message: string;
  status: 'pending' | 'accepted' | 'rejected';
  created_at: string;
}

export default function DemandResponsesPage() {
  const router = useRouter();
  const params = useParams();
  const demandId = params.id as string;

  const [responses, setResponses] = useState<WorkerResponse[]>([]);
  const [loading, setLoading] = useState(true);

  // 添加样式以实现弹框居中
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .custom-modal-wrapper {
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
      }
      .custom-modal-wrapper .arco-modal {
        margin: 0 !important;
        top: 0 !important;
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  // 加载响应列表
  const loadResponses = async () => {
    try {
      const response = await api.get(`/demands/${demandId}/responses`);
      // API 直接返回数组数据
      console.log('响应列表数据:', response);
      const responseData = Array.isArray(response) ? response : [];
      setResponses(responseData);
    } catch (error) {
      console.error('加载响应列表失败:', error);
      Message.error('加载失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResponses();
  }, [demandId]);

  // 接受响应
  const handleAccept = (response: WorkerResponse) => {
    Modal.confirm({
      title: '确认接受该工人',
      content: (
        <div className="py-2">
          <div className="mb-4 p-3 bg-blue-50 rounded-lg">
            <div className="flex items-center gap-3 mb-2">
              <Avatar size={40} style={{ backgroundColor: '#3370ff' }}>
                {response.worker_avatar ? (
                  <img src={response.worker_avatar} alt={response.worker_name} />
                ) : (
                  response.worker_name.charAt(0)
                )}
              </Avatar>
              <div>
                <div className="font-semibold text-gray-800">{response.worker_name}</div>
                <div className="text-sm text-gray-600">
                  <Rate readonly value={response.worker_rating} size="small" /> 
                  已完成 {response.worker_completed_orders} 单
                </div>
              </div>
            </div>
          </div>
          <p className="text-gray-700">接受后将立即创建订单，该工人将开始为您服务。</p>
          <p className="text-orange-600 text-sm mt-2">⚠️ 此操作不可撤销，请确认后再继续</p>
        </div>
      ),
      okText: '确认接受',
      cancelText: '取消',
      style: {
        maxWidth: 'calc(100vw - 40px)',
        width: '90vw',
      },
      wrapClassName: 'custom-modal-wrapper',
      onOk: async () => {
        try {
          await api.post(`/demands/${demandId}/responses/${response.id}/accept`);
          Message.success('已接受，订单已创建');
          loadResponses();
        } catch (error: any) {
          Message.error(error.response?.data?.message || '操作失败');
        }
      },
    });
  };

  // 拒绝响应
  const handleReject = (responseId: string) => {
    Modal.confirm({
      title: '确认拒绝',
      content: '确认拒绝该工人的响应吗？',
      okText: '确认拒绝',
      cancelText: '取消',
      style: {
        maxWidth: 'calc(100vw - 40px)',
        width: '90vw',
      },
      wrapClassName: 'custom-modal-wrapper',
      onOk: async () => {
        try {
          await api.post(`/demands/${demandId}/responses/${responseId}/reject`);
          Message.success('已拒绝');
          loadResponses();
        } catch (error) {
          Message.error('操作失败');
        }
      },
    });
  };

  // 查看工人详情
  const viewWorkerProfile = (workerId: string) => {
    router.push(`/enterprise/workers/${workerId}`);
  };

  // 拨打电话
  const callWorker = (phone: string) => {
    window.location.href = `tel:${phone}`;
  };

  // 响应卡片
  const ResponseCard = ({ response }: { response: WorkerResponse }) => (
    <Card className="mb-4" bordered>
      <div className="space-y-4">
        {/* 工人信息 */}
        <div className="flex items-start gap-3">
          <Avatar size={50} style={{ backgroundColor: '#3370ff' }}>
            {response.worker_avatar ? (
              <img src={response.worker_avatar} alt={response.worker_name} />
            ) : (
              response.worker_name.charAt(0)
            )}
          </Avatar>

          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-lg font-semibold text-gray-800">
                {response.worker_name}
              </h3>
              {response.status === 'pending' && (
                <Tag color="blue">待处理</Tag>
              )}
              {response.status === 'accepted' && (
                <Tag color="green">已接受</Tag>
              )}
              {response.status === 'rejected' && (
                <Tag color="red">已拒绝</Tag>
              )}
            </div>

            <div className="flex items-center gap-3 text-sm text-gray-600 mb-2">
              <span>
                <Rate readonly value={response.worker_rating} size="small" />
              </span>
              <span>已完成 {response.worker_completed_orders} 单</span>
            </div>

            <div className="text-sm text-gray-500">
              响应时间：{response.created_at}
            </div>
          </div>
        </div>

        {/* 响应留言 */}
        {response.message && (
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-sm text-gray-700">{response.message}</p>
          </div>
        )}

        {/* 操作按钮 */}
        <div className="space-y-2">
          {/* 第一行：查看和联系按钮 */}
          <div className="flex gap-2">
            <Button
              type="outline"
              size="small"
              icon={<IconUser />}
              onClick={() => viewWorkerProfile(response.worker_id)}
              className="flex-1"
            >
              查看资料
            </Button>
            
            <Button
              type="outline"
              size="small"
              icon={<IconPhone />}
              onClick={() => callWorker(response.phone)}
              className="flex-1"
            >
              联系工人
            </Button>
          </div>

          {/* 第二行：接受和拒绝按钮（仅待处理状态显示） */}
          {response.status === 'pending' && (
            <div className="flex gap-2">
              <Button
                type="primary"
                size="small"
                icon={<IconCheckCircle />}
                onClick={() => handleAccept(response)}
                className="flex-1"
              >
                接受
              </Button>
              
              <Button
                type="outline"
                status="danger"
                size="small"
                icon={<IconCloseCircle />}
                onClick={() => handleReject(response.id)}
                className="flex-1"
              >
                拒绝
              </Button>
            </div>
          )}
        </div>
      </div>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 头部 */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="px-4 py-4 flex items-center">
          <Button
            type="text"
            icon={<IconLeft />}
            onClick={() => router.back()}
          />
          <h1 className="text-lg font-semibold ml-2">工人响应</h1>
        </div>
      </div>

      {/* 内容区域 */}
      <div className="p-4">
        <Spin loading={loading} style={{ display: 'block' }}>
          {responses.length === 0 ? (
            <Empty description="暂无工人响应" />
          ) : (
            <div>
              {/* 统计信息 */}
              <div className="bg-white rounded-lg p-4 mb-4">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-blue-600">
                      {responses.length}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">总响应</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-green-600">
                      {responses.filter(r => r.status === 'accepted').length}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">已接受</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-orange-600">
                      {responses.filter(r => r.status === 'pending').length}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">待处理</p>
                  </div>
                </div>
              </div>

              {/* 响应列表 */}
              <div className="space-y-4">
                {responses.map((response) => (
                  <ResponseCard key={response.id} response={response} />
                ))}
              </div>
            </div>
          )}
        </Spin>
      </div>
    </div>
  );
}
