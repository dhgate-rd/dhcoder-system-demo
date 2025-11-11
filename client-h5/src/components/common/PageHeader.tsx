'use client';

import { Button } from '@arco-design/web-react';
import { IconLeft } from '@arco-design/web-react/icon';
import { useRouter } from 'next/navigation';
import { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  onBack?: () => void;
  rightContent?: ReactNode;
  fixed?: boolean;
}

export default function PageHeader({
  title,
  onBack,
  rightContent,
  fixed = true,
}: PageHeaderProps) {
  const router = useRouter();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      router.back();
    }
  };

  return (
    <div
      className={`bg-white shadow-sm ${
        fixed ? 'sticky top-0 z-10' : ''
      }`}
    >
      <div className="px-4 py-4 flex items-center justify-between">
        <div className="flex items-center">
          <Button type="text" icon={<IconLeft />} onClick={handleBack} />
          <h1 className="text-lg font-semibold ml-2">{title}</h1>
        </div>
        {rightContent && <div>{rightContent}</div>}
      </div>
    </div>
  );
}
