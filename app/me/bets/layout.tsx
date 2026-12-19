import React, { Suspense } from 'react';
import YearList from '@/components/dashboard/YearList';

export default function BetsLayout({
  children
}: {
  children?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-screen">
      <Suspense fallback={null}>
        <YearList />
      </Suspense>
      {children}
    </div>
  );
}
