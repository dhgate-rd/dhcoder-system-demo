import { Tag } from '@arco-design/web-react';

interface StatusTagProps {
  status: string;
  type?: 'demand' | 'order';
}

export default function StatusTag({ status, type = 'demand' }: StatusTagProps) {
  if (type === 'demand') {
    const statusMap: Record<string, { text: string; color: string }> = {
      draft: { text: '草稿', color: 'gray' },
      published: { text: '已发布', color: 'blue' },
      in_progress: { text: '进行中', color: 'orange' },
      completed: { text: '已完成', color: 'green' },
      cancelled: { text: '已取消', color: 'red' },
    };
    const config = statusMap[status] || { text: status, color: 'gray' };
    return <Tag color={config.color}>{config.text}</Tag>;
  }

  if (type === 'order') {
    const statusMap: Record<string, { text: string; color: string }> = {
      pending: { text: '待确认', color: 'orange' },
      confirmed: { text: '已确认', color: 'blue' },
      in_progress: { text: '进行中', color: 'cyan' },
      submitted: { text: '待验收', color: 'purple' },
      completed: { text: '已完成', color: 'green' },
      cancelled: { text: '已取消', color: 'red' },
    };
    const config = statusMap[status] || { text: status, color: 'gray' };
    return <Tag color={config.color}>{config.text}</Tag>;
  }

  return <Tag>{status}</Tag>;
}
