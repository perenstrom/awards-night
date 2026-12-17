'use client';

import { clsx } from 'clsx';
import { useEffect, useState, useSyncExternalStore } from 'react';
import styles from './NominationsWrapper.module.css';

type RestrictedBy = 'height' | 'width';

const getRestrictedBy = (): RestrictedBy => {
  const windowRatio = window.innerWidth / window.innerHeight;
  const targetContentRatio = 61 / 40;

  return windowRatio >= targetContentRatio ? 'height' : 'width';
};

const subscribeToResize = (onResize: () => void) => {
  window.addEventListener('resize', onResize);
  return () => window.removeEventListener('resize', onResize);
};

export const NominationsWrapper: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const restrictedBy = useSyncExternalStore(
    subscribeToResize,
    getRestrictedBy,
    () => null
  );

  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (restrictedBy) {
      const timeOut = setTimeout(() => setVisible(true), 100);

      return () => clearTimeout(timeOut);
    }
  }, [restrictedBy]);

  return (
    <div className={clsx('flex h-screen w-full', styles.main)}>
      <div
        className={clsx(styles.mainWrapper, {
          [styles.heightRestricted]: restrictedBy === 'height',
          [styles.widthRestricted]: restrictedBy === 'width',
          [styles.visible]: visible
        })}
      >
        {children}
      </div>
    </div>
  );
};
