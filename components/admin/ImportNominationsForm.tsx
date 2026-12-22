'use client';

import React, { useState, useTransition } from 'react';
import { previewNominationImport } from '@/app/admin/actions';
import { AdminSection } from '@/components/admin/AdminSection';
import { ConfirmImport } from '@/components/admin/ConfirmImport';
import { Alert } from '@/components/base/Alert';
import { Button } from '@/components/ui/button';
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel
} from '@/components/ui/field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import type { ImportPreviewResult } from '@/types/nominationImport';
import type { BaseYear, Category } from '@/types/nominations';
import type { StatusMessage } from '@/types/utilityTypes';
import { getGenericErrorMessage } from '@/utils/statusMessages';

interface Props {
  availableYears: BaseYear[];
  availableCategories: Category[];
}

export const ImportNominationsForm: React.FC<Props> = ({
  availableYears,
  availableCategories
}) => {
  const [year, setYear] = useState(String(availableYears[0]?.year ?? ''));
  const [text, setText] = useState('');
  const [result, setResult] = useState<ImportPreviewResult | null>(null);
  const [summary, setSummary] = useState<StatusMessage | null>(null);
  const [pending, startTransition] = useTransition();

  const continueToConfirm = (event: React.FormEvent) => {
    event.preventDefault();
    setSummary(null);
    startTransition(async () => {
      const failed: ImportPreviewResult = {
        status: 'failed',
        message: getGenericErrorMessage().message
      };
      const newResult = await previewNominationImport(
        parseInt(year, 10),
        text
      ).catch(() => failed);
      setResult(newResult ?? failed);
    });
  };

  if (result?.status === 'ready') {
    return (
      <AdminSection title="Import nominations">
        <ConfirmImport
          preview={result.preview}
          categories={availableCategories}
          onBack={() => setResult(null)}
          onSaved={(newSummary) => {
            setSummary(newSummary);
            setText('');
            setResult(null);
          }}
        />
      </AdminSection>
    );
  }

  return (
    <AdminSection title="Import nominations">
      <form onSubmit={continueToConfirm}>
        <FieldGroup className="gap-4">
          <Field className="max-w-48">
            <FieldLabel htmlFor="import-year">Import to year</FieldLabel>
            <Select value={year} onValueChange={setYear}>
              <SelectTrigger id="import-year" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {availableYears.map(({ year }) => (
                  <SelectItem key={year} value={String(year)}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel htmlFor="import-text">Pasted nominations</FieldLabel>
            <Textarea
              id="import-text"
              value={text}
              onChange={(event) => setText(event.target.value)}
              aria-describedby="import-hint"
              required
            />
            <FieldDescription id="import-hint">
              One nomination per line, with the columns category, title and
              nominee, separated by tabs or commas. The nominee is optional.
            </FieldDescription>
          </Field>
          <div className="flex items-center gap-4">
            <Button type="submit" disabled={pending}>
              Continue
            </Button>
            {pending && <Spinner className="size-8" />}
          </div>
        </FieldGroup>
      </form>
      {result?.status === 'invalid' && (
        <div className="mt-4">
          <Alert
            severity="error"
            message={
              <ul>
                {result.errors.map(({ line, message }) => (
                  <li key={`${line}-${message}`}>
                    {`Line ${line}: ${message}`}
                  </li>
                ))}
              </ul>
            }
          />
        </div>
      )}
      {result?.status === 'failed' && (
        <div className="mt-4">
          <Alert severity="error" message={result.message} />
        </div>
      )}
      {summary && (
        <div className="mt-4">
          <Alert severity={summary.severity} message={summary.message} />
        </div>
      )}
    </AdminSection>
  );
};
