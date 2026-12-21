'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export const NominationsPoller = (props: {
  bettingOpen: boolean;
  awardsFinished: boolean;
  children: React.ReactNode;
}) => {
  const { children, bettingOpen, awardsFinished } = props;
  const router = useRouter();

  useEffect(() => {
    if (!bettingOpen && !awardsFinished) {
      const interval = setInterval(() => router.refresh(), 10000);

      return () => clearInterval(interval);
    }
  }, [awardsFinished, bettingOpen, router]);

  return <>{children}</>;
};
