'use client';

import { useEffect } from 'react';
import { revalidatePath } from '@/app/[year]/(presentation)/actions';

export const NominationsPoller = (props: {
  bettingOpen: boolean;
  awardsFinished: boolean;
  children: React.ReactNode;
}) => {
  const { children, bettingOpen, awardsFinished } = props;

  useEffect(() => {
    if (!bettingOpen && !awardsFinished) {
      const interval = setInterval(() => revalidatePath('/'), 10000);

      return () => clearInterval(interval);
    }
  }, [awardsFinished, bettingOpen]);

  return <>{children}</>;
};
