import React from 'react';
import YearList from '@/components/dashboard/YearList';

export default function BetsLayout({
  children
}: {
  children?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-screen">
      <YearList />
      {children}
    </div>
  );
}
