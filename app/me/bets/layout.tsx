import React, { Suspense } from 'react';
import { YearListWithSkeleton } from '@/components/dashboard/YearListWithSkeleton';

export default function BetsLayout({
  children
}: {
  children?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-screen">
      <Suspense fallback={null}>
        <YearListWithSkeleton />
      </Suspense>
      {children}
    </div>
  );
}
