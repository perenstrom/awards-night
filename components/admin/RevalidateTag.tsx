'use client';

import React, { RefObject, useEffect, useRef, useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field';
import { Alert } from '@/components/base/Alert';
import { AdminSection } from '@/components/admin/AdminSection';
import { AdminFieldRow } from '@/components/admin/AdminFieldRow';
import { tags } from '@/lib/cacheTags';
import { revalidateTag } from '../../app/admin/actions';

const typeWideTags = Object.values(tags).filter(
  (tag) => typeof tag === 'string'
);

const FormContent: React.FC<{
  inputRef: RefObject<HTMLInputElement | null>;
}> = ({ inputRef }) => {
  const { pending } = useFormStatus();

  return (
    <>
      <AdminFieldRow>
        <Field className="min-w-48 max-w-md flex-1">
          <FieldLabel htmlFor="tag">Tag</FieldLabel>
          <Input
            ref={inputRef}
            id="tag"
            name="tag"
            aria-describedby="tag-hint"
          />
        </Field>
        <Button
          name="action"
          value="revalidateTag"
          type="submit"
          disabled={pending}
        >
          Revalidate
        </Button>
        {pending && <Spinner className="size-8" />}
      </AdminFieldRow>
      <FieldDescription id="tag-hint" className="last:mt-2">
        Type-wide tags: {typeWideTags.join(', ')}. For one owner&apos;s data,
        use {'<data>:<owner>:<id>'}, such as bets:player:12. For one year&apos;s
        nominations and winners, use year:2026.
      </FieldDescription>
    </>
  );
};

export const RevalidateTag = () => {
  const [statusMessage, revalidateTagAction] = useActionState(
    revalidateTag,
    null
  );
  const tagInputElement = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (statusMessage?.severity !== 'error' && tagInputElement.current) {
      tagInputElement.current.value = '';
      tagInputElement.current.focus();
    }
  }, [statusMessage]);

  return (
    <AdminSection title="Revalidate Tag">
      <form action={revalidateTagAction}>
        <FormContent inputRef={tagInputElement} />
      </form>
      {statusMessage && (
        <div className="mt-4">
          <Alert
            severity={statusMessage.severity}
            message={statusMessage.message}
          />
        </div>
      )}
    </AdminSection>
  );
};
