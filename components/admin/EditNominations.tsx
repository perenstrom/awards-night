'use client';

import React, { useState } from 'react';
import { useFormStatus } from 'react-dom';
import {
  addNomination,
  editNomination,
  removeNomination
} from '@/app/admin/actions';
import { AdminFieldRow } from '@/components/admin/AdminFieldRow';
import { AdminForm } from '@/components/admin/AdminForm';
import { FilmSelect } from '@/components/admin/FilmSelect';
import { Alert } from '@/components/base/Alert';
import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Film } from '@/types/nominations';
import { Nullable, StatusMessage } from '@/types/utilityTypes';

interface EditableNomination {
  id: number;
  film: Film;
  nominee: string;
  betCount: number;
}

const SubmitButton = (props: React.ComponentProps<typeof Button>) => {
  const { pending } = useFormStatus();

  return <Button type="submit" size="sm" disabled={pending} {...props} />;
};

const NominationRow: React.FC<{
  nomination: EditableNomination;
  eligibleFilms: Film[];
  bettingOpen: boolean;
  onResult: (statusMessage: Nullable<StatusMessage>) => void;
}> = ({ nomination, eligibleFilms, bettingOpen, onResult }) => {
  const { id, film, nominee, betCount } = nomination;
  const [selectedFilm, setSelectedFilm] = useState(film.imdbId);

  const name = [film.name, nominee].filter(Boolean).join(' – ');
  const bets = betCount === 1 ? '1 bet' : `${betCount} bets`;
  const filmChanged = selectedFilm !== film.imdbId;
  const films = eligibleFilms.some(({ imdbId }) => imdbId === film.imdbId)
    ? eligibleFilms
    : [film, ...eligibleFilms];

  return (
    <li className="border-b py-4">
      <p className="mb-2 font-semibold">{name}</p>
      <div className="flex flex-wrap items-end gap-2">
        <AdminForm
          action={editNomination}
          onResult={onResult}
          confirmation={
            filmChanged
              ? `Change the film for "${name}"? This affects ${bets}, which will stay on the nomination.`
              : undefined
          }
          className="w-full sm:w-auto sm:flex-1"
        >
          <input type="hidden" name="nominationId" value={id} />
          <AdminFieldRow className="gap-2">
            {bettingOpen && (
              <Field className="min-w-48 flex-1">
                <FieldLabel htmlFor={`film-${id}`}>Film</FieldLabel>
                <FilmSelect
                  id={`film-${id}`}
                  name={filmChanged ? 'film' : undefined}
                  films={films}
                  value={selectedFilm}
                  onValueChange={setSelectedFilm}
                />
              </Field>
            )}
            <Field className="min-w-40 flex-1">
              <FieldLabel htmlFor={`nominee-${id}`}>Nominee</FieldLabel>
              <Input
                id={`nominee-${id}`}
                name="nominee"
                defaultValue={nominee}
              />
            </Field>
            <SubmitButton aria-label={`Save ${name}`}>Save</SubmitButton>
          </AdminFieldRow>
        </AdminForm>
        {bettingOpen && (
          <AdminForm
            action={removeNomination}
            onResult={onResult}
            confirmation={`Remove "${name}"? This also deletes ${bets}.`}
          >
            <input type="hidden" name="nominationId" value={id} />
            <SubmitButton variant="destructive" aria-label={`Remove ${name}`}>
              Remove
            </SubmitButton>
          </AdminForm>
        )}
      </div>
    </li>
  );
};

interface Props {
  year: number;
  category: { slug: string; name: string };
  nominations: EditableNomination[];
  eligibleFilms: Film[];
  bettingOpen: boolean;
}

export const EditNominations: React.FC<Props> = ({
  year,
  category,
  nominations,
  eligibleFilms,
  bettingOpen
}) => {
  const [statusMessage, setStatusMessage] =
    useState<Nullable<StatusMessage>>(null);

  return (
    <details className="mt-4 rounded-xl border bg-card p-4 text-card-foreground">
      <summary className="cursor-pointer font-semibold">
        Edit {category.name} nominations
      </summary>
      <ul>
        {nominations.map((nomination) => (
          <NominationRow
            key={`${nomination.id}-${nomination.film.imdbId}`}
            nomination={nomination}
            eligibleFilms={eligibleFilms}
            bettingOpen={bettingOpen}
            onResult={setStatusMessage}
          />
        ))}
      </ul>
      {bettingOpen && (
        <AdminForm
          action={addNomination}
          onResult={setStatusMessage}
          label="Add a nomination"
          className="mt-4"
        >
          <input type="hidden" name="year" value={year} />
          <input type="hidden" name="category" value={category.slug} />
          <AdminFieldRow className="gap-2">
            <Field className="min-w-48 flex-1">
              <FieldLabel htmlFor={`film-${category.slug}`}>Film</FieldLabel>
              <FilmSelect
                id={`film-${category.slug}`}
                name="film"
                films={eligibleFilms}
                defaultValue={eligibleFilms[0]?.imdbId}
              />
            </Field>
            <Field className="min-w-40 flex-1">
              <FieldLabel htmlFor={`nominee-${category.slug}`}>
                Nominee
              </FieldLabel>
              <Input id={`nominee-${category.slug}`} name="nominee" />
            </Field>
            <SubmitButton>Add</SubmitButton>
          </AdminFieldRow>
        </AdminForm>
      )}
      {statusMessage && (
        <div className="mt-4">
          <Alert
            severity={statusMessage.severity}
            message={statusMessage.message}
          />
        </div>
      )}
    </details>
  );
};
