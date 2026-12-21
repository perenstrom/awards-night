import React, { Suspense } from 'react';
import YearList from '@/components/dashboard/YearList';
import { YearListSkeleton } from '@/components/dashboard/YearListSkeleton';

export default function BetsLayout({
  children
}: {
  children?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-screen">
      <Suspense fallback={<YearListSkeleton />}>
        <YearList />
      </Suspense>
      {children}
    </div>
  );
}
