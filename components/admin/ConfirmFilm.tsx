'use client';

import React, { useId, useState, useTransition } from 'react';
import { findFilm, searchFilms } from '@/app/admin/actions';
import { AdminFieldRow } from '@/components/admin/AdminFieldRow';
import { Alert } from '@/components/base/Alert';
import { FilmPoster } from '@/components/FilmPoster';
import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import type { FilmMatch } from '@/types/nominationImport';
import type { Film } from '@/types/nominations';
import { ERROR_CODES, getError } from '@/utils/errors';

const nameWithYear = ({
  name,
  releaseDate
}: {
  name: string;
  releaseDate?: string;
}) =>
  `${name} (${releaseDate ? new Date(releaseDate).getFullYear() : 'n/a'})`;

const searchErrorMessage = getError(ERROR_CODES.TMDB_SEARCH_ERROR).message;

interface Props {
  match: FilmMatch;
  film: Film | null;
  categoryNames: string;
  disabled: boolean;
  onFilmChange: (film: Film | null) => void;
}

export const ConfirmFilm: React.FC<Props> = ({
  match,
  film,
  categoryNames,
  disabled,
  onFilmChange
}) => {
  const id = useId();
  const [candidates, setCandidates] = useState(match.candidates);
  const [errorMessage, setErrorMessage] = useState(
    match.searchFailed ? searchErrorMessage : null
  );
  const [pending, startTransition] = useTransition();
  const locked = pending || disabled;

  const selectFilm = (imdbOrTmdbId: string) => {
    // Without a film the import can't be saved, so it can't use the old film meanwhile.
    onFilmChange(null);
    startTransition(async () => {
      const newFilm = await findFilm(imdbOrTmdbId).catch(() => null);
      onFilmChange(newFilm ?? film);
      setErrorMessage(
        newFilm
          ? null
          : `Couldn't find a film with an IMDb ID on TMDb for ${imdbOrTmdbId}.`
      );
    });
  };

  const searchAgain = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await searchFilms(null, formData).catch(() => null);
      if (!result?.success) {
        setErrorMessage(searchErrorMessage);
        return;
      }
      setCandidates(result.data);
      setErrorMessage(result.data.length === 0 ? 'No films found.' : null);
    });
  };

  const enterImdbId = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const imdbId = new FormData(event.currentTarget).get('imdbId') as string;
    if (imdbId.trim()) selectFilm(imdbId.trim());
  };

  return (
    <li aria-label={match.title} className="border-b py-4">
      <h4 className="font-semibold">{match.title}</h4>
      <p className="text-sm text-muted-foreground">{categoryNames}</p>
      <div className="my-3 flex min-h-18 items-center gap-3 sm:min-h-12">
        {pending && <Spinner className="size-8" />}
        {!pending && film && (
          <>
            <FilmPoster poster={film.poster} />
            <div>
              <p>{nameWithYear(film)}</p>
              <p className="text-sm text-muted-foreground">
                {`IMDb ID: ${film.imdbId}`}
              </p>
            </div>
          </>
        )}
        {!pending && !film && <p>No film selected</p>}
      </div>
      <AdminFieldRow className="gap-4">
        {candidates.length > 0 && (
          <Field className="min-w-48 flex-1">
            <FieldLabel htmlFor={`${id}-candidate`}>Search results</FieldLabel>
            <Select value="" onValueChange={selectFilm} disabled={locked}>
              <SelectTrigger id={`${id}-candidate`} className="w-full">
                <SelectValue placeholder="Pick another film" />
              </SelectTrigger>
              <SelectContent>
                {candidates.map((candidate) => (
                  <SelectItem
                    key={candidate.tmdbId}
                    value={String(candidate.tmdbId)}
                  >
                    {nameWithYear(candidate)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        )}
        <form
          onSubmit={searchAgain}
          className="flex min-w-60 flex-1 items-end gap-2"
        >
          <Field>
            <FieldLabel htmlFor={`${id}-query`}>Search again</FieldLabel>
            <Input
              id={`${id}-query`}
              name="filmQuery"
              defaultValue={match.title}
              required
            />
          </Field>
          <Button type="submit" variant="secondary" disabled={locked}>
            Search
          </Button>
        </form>
        <form
          onSubmit={enterImdbId}
          className="flex min-w-60 flex-1 items-end gap-2"
        >
          <Field>
            <FieldLabel htmlFor={`${id}-imdb-id`}>IMDb ID</FieldLabel>
            <Input id={`${id}-imdb-id`} name="imdbId" required />
          </Field>
          <Button type="submit" variant="secondary" disabled={locked}>
            Use
          </Button>
        </form>
      </AdminFieldRow>
      {errorMessage && (
        <div className="mt-4">
          <Alert severity="error" message={errorMessage} />
        </div>
      )}
    </li>
  );
};
