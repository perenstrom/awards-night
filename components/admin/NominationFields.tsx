'use client';

import { Field, FieldLabel } from '@/components/ui/field';
import { AdminFieldRow } from '@/components/admin/AdminFieldRow';
import { FilmSelect } from '@/components/admin/FilmSelect';
import { Input } from '@/components/ui/input';
import { Film } from '@/types/nominations';

interface Props {
  availableFilms: Film[];
  index: number;
}

export const NominationFields = ({ availableFilms, index }: Props) => {
  return (
    <AdminFieldRow className="mt-4">
      <Field className="min-w-48 flex-1">
        <FieldLabel htmlFor={`film-${index}`}>Film</FieldLabel>
        <FilmSelect
          id={`film-${index}`}
          name="films"
          films={availableFilms}
          defaultValue={availableFilms[0]?.imdbId}
        />
      </Field>
      <Field className="min-w-40 flex-1">
        <FieldLabel htmlFor={`nominee-${index}`}>Nominee</FieldLabel>
        <Input id={`nominee-${index}`} name={`nominees`} />
      </Field>
    </AdminFieldRow>
  );
};
