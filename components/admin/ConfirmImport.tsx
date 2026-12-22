'use client';

import React, { useState, useTransition } from 'react';
import { importNominations } from '@/app/admin/actions';
import { ConfirmFilm } from '@/components/admin/ConfirmFilm';
import { Alert } from '@/components/base/Alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import type { ImportPreview, ImportRow } from '@/types/nominationImport';
import type { Category, Film } from '@/types/nominations';
import type { StatusMessage } from '@/types/utilityTypes';
import {
  getGenericErrorMessage,
  getStatusMessage
} from '@/utils/statusMessages';

const count = (amount: number, singular: string, plural: string) =>
  `${amount} ${amount === 1 ? singular : plural}`;

interface Props {
  preview: ImportPreview;
  categories: Category[];
  onBack: () => void;
  onSaved: (summary: StatusMessage) => void;
}

export const ConfirmImport: React.FC<Props> = ({
  preview,
  categories,
  onBack,
  onSaved
}) => {
  const { year } = preview;
  const [rows, setRows] = useState(preview.rows);
  const [films, setFilms] = useState<Record<string, Film | null>>(() =>
    Object.fromEntries(
      preview.filmMatches.map(({ title, film }) => [title, film ?? null])
    )
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const nameOf = (slug: string) =>
    categories.find((category) => category.slug === slug)?.name ?? slug;
  const namesOf = (slugs: string[]) =>
    [...new Set(slugs)].map(nameOf).join(', ');

  const filmMatches = preview.filmMatches.filter(({ title }) =>
    rows.some((row) => row.title === title)
  );
  const importedCategories = [
    ...new Set(rows.map(({ categorySlug }) => categorySlug))
  ];
  const allFilmsConfirmed = rows.every(({ title }) => films[title]);

  const editNominee = (editedRow: ImportRow, nominee: string) =>
    setRows((current) =>
      current.map((row) =>
        row.line === editedRow.line ? { ...row, nominee } : row
      )
    );

  const save = () =>
    startTransition(async () => {
      setErrorMessage(null);
      const nominations = rows.flatMap(({ categorySlug, title, nominee }) => {
        const film = films[title];
        return film
          ? [{ categorySlug, filmImdbId: film.imdbId, nominee }]
          : [];
      });
      const result = await importNominations(year, nominations).catch(
        () => null
      );
      if (!result?.success) {
        setErrorMessage(result?.message ?? getGenericErrorMessage().message);
        return;
      }

      const { nominationCount, savedCategories, skippedCategories } = result;
      const allSkipped = [...preview.skippedCategories, ...skippedCategories];
      const saved = `Saved ${count(nominationCount, 'nomination', 'nominations')} in ${count(savedCategories.length, 'category', 'categories')}.`;
      onSaved(
        getStatusMessage(
          nominationCount > 0 ? 'success' : 'info',
          allSkipped.length > 0
            ? `${saved} Skipped, already had nominations: ${namesOf(allSkipped)}.`
            : saved
        )
      );
    });

  return (
    <div className="space-y-6">
      {preview.skippedCategories.length > 0 && (
        <Alert
          severity="info"
          message={
            <ul>
              {preview.skippedCategories.map((slug) => (
                <li key={slug}>
                  {`${nameOf(slug)} already has nominations, will be skipped`}
                </li>
              ))}
            </ul>
          }
        />
      )}
      <section aria-label="Films">
        <h3 className="text-lg font-semibold">{`Films for ${year}`}</h3>
        <ul>
          {filmMatches.map((match) => (
            <ConfirmFilm
              key={match.title}
              match={match}
              film={films[match.title]}
              categoryNames={namesOf(
                rows
                  .filter(({ title }) => title === match.title)
                  .map(({ categorySlug }) => categorySlug)
              )}
              disabled={pending}
              onFilmChange={(film) =>
                setFilms((current) => ({ ...current, [match.title]: film }))
              }
            />
          ))}
        </ul>
      </section>
      <section aria-label="Nominations">
        <h3 className="text-lg font-semibold">Nominations</h3>
        {importedCategories.map((slug) => (
          <div key={slug} className="mt-4">
            <h4 className="font-semibold">{nameOf(slug)}</h4>
            <ul>
              {rows
                .filter(({ categorySlug }) => categorySlug === slug)
                .map((row) => {
                  const label = `${row.title} in ${nameOf(slug)}`;
                  return (
                    <li
                      key={row.line}
                      className="flex flex-wrap items-center gap-2 border-b py-2"
                    >
                      <span className="min-w-40 flex-1">{row.title}</span>
                      <Input
                        className="min-w-40 flex-1"
                        aria-label={`Nominee for ${label}`}
                        placeholder="Nominee"
                        value={row.nominee ?? ''}
                        disabled={pending}
                        onChange={(event) =>
                          editNominee(row, event.target.value)
                        }
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        aria-label={`Remove ${[label, row.nominee].filter(Boolean).join(', ')}`}
                        disabled={pending}
                        onClick={() =>
                          setRows((current) =>
                            current.filter(({ line }) => line !== row.line)
                          )
                        }
                      >
                        Remove
                      </Button>
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </section>
      {errorMessage && <Alert severity="error" message={errorMessage} />}
      <div className="flex items-center gap-4">
        <Button
          type="button"
          variant="secondary"
          disabled={pending}
          onClick={onBack}
        >
          Back
        </Button>
        <Button
          type="button"
          disabled={pending || rows.length === 0 || !allFilmsConfirmed}
          onClick={save}
        >
          Save nominations
        </Button>
        {pending && <Spinner className="size-8" />}
      </div>
    </div>
  );
};
