'use client';

import { useState } from 'react';
import { Button, Card, Message } from '@arco-design/web-react';
import api from '@/lib/api';

export default function TestApiPage() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const testDemandsApi = async () => {
    setLoading(true);
    try {
      console.log('开始调用 API...');
          const response = await api.get('/demands', {
      params: { status: 'published', page: 1, limit: 10 },
    });
      console.log('API 响应:', response);
      setResult(response);
      Message.success('API 调用成功');
    } catch (error: any) {
      console.error('API 调用失败:', error);
      setResult({
        error: true,
        message: error.message,
        response: error.response?.data,
      });
      Message.error('API 调用失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <Card title="API 测试">
        <div className="space-y-4">
          <Button
            type="primary"
            onClick={testDemandsApi}
            loading={loading}
          >
            测试 /api/demands
          </Button>

          {result && (
            <pre className="bg-gray-100 p-4 rounded overflow-auto text-xs">
              {JSON.stringify(result, null, 2)}
            </pre>
          )}
        </div>
      </Card>
    </div>
  );
}
