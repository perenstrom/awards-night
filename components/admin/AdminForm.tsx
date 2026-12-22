'use client';

import React from 'react';
import { AdminAction, useAdminForm } from '@/components/admin/useAdminForm';
import { Nullable, StatusMessage } from '@/types/utilityTypes';

interface Props {
  action: AdminAction;
  onResult: (statusMessage: Nullable<StatusMessage>) => void;
  confirmation?: string;
  className?: string;
  children: React.ReactNode;
}

export const AdminForm: React.FC<Props> = ({
  action,
  onResult,
  confirmation,
  className,
  children
}) => {
  const { formProps } = useAdminForm(async (previousState, formData) => {
    const result = await action(previousState, formData);
    onResult(result);
    return result;
  });

  return (
    <form
      {...formProps}
      onSubmit={(event) => {
        if (confirmation && !confirm(confirmation)) {
          event.preventDefault();
          return;
        }
        formProps.onSubmit(event);
      }}
      className={className}
    >
      {children}
    </form>
  );
};
