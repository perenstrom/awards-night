'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Film } from '@/types/nominations';

interface Props extends React.ComponentProps<typeof Select> {
  id: string;
  films: Film[];
}

export const FilmSelect = ({ id, films, ...selectProps }: Props) => (
  <Select {...selectProps}>
    <SelectTrigger id={id}>
      <SelectValue />
    </SelectTrigger>
    <SelectContent>
      {films.map((film) => (
        <SelectItem key={film.imdbId} value={film.imdbId}>
          {`${film.name}${
            film.releaseDate
              ? ` (${new Date(film.releaseDate).getFullYear()})`
              : ''
          }`}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
);
