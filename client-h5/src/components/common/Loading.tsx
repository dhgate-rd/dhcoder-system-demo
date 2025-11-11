import { Spin } from '@arco-design/web-react';

interface LoadingProps {
  tip?: string;
  size?: 'small' | 'default' | 'large' | number;
  fullScreen?: boolean;
}

export default function Loading({ tip, size = 'default', fullScreen = false }: LoadingProps) {
  if (fullScreen) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white bg-opacity-90 z-50">
        <div className="text-center">
          <Spin size={typeof size === 'number' ? size : 40} />
          {tip && <p className="mt-4 text-gray-600">{tip}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-12">
      <div className="text-center">
        <Spin size={16} />
        {tip && <p className="mt-4 text-gray-600">{tip}</p>}
      </div>
    </div>
  );
}
