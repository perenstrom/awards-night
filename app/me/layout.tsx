import React from 'react';

export default function MeLayout({ children }: { children?: React.ReactNode }) {
  return <div className="flex min-h-screen w-screen">{children}</div>;
}
