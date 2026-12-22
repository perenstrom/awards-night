import { startTransition, useActionState, useRef } from 'react';
import type { FormEvent } from 'react';
import type { Nullable, StatusMessage } from '@/types/utilityTypes';

export type AdminAction = (
  previousState: Nullable<StatusMessage>,
  formData: FormData
) => Promise<Nullable<StatusMessage>>;

// React resets a form after its `action` runs, even when the action returns an error.
// Dispatching from `onSubmit` instead leaves the fields alone. Keep the form's `action`
// too, so that React can replay a submit made before hydration (a replay does reset the form).
export const submitWithoutReset =
  (action: (formData: FormData) => void) =>
  (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const { submitter } = event.nativeEvent as SubmitEvent;
    const formData = new FormData(event.currentTarget, submitter);
    startTransition(() => action(formData));
  };

export const useAdminForm = (action: AdminAction, onSuccess?: () => void) => {
  const formRef = useRef<HTMLFormElement>(null);
  const [statusMessage, formAction] = useActionState(
    async (previousState: Nullable<StatusMessage>, formData: FormData) => {
      const result = await action(previousState, formData);
      if (result && result.severity !== 'error') {
        formRef.current?.reset();
        onSuccess?.();
      }
      return result;
    },
    null
  );

  return {
    statusMessage,
    formProps: {
      ref: formRef,
      action: formAction,
      onSubmit: submitWithoutReset(formAction)
    }
  };
};
