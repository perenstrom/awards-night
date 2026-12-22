import type { Film, TmdbFilmResult } from './nominations';
import type { Nullable } from './utilityTypes';

export interface ImportError {
  line: number;
  message: string;
}

export interface ImportRow {
  line: number;
  categorySlug: string;
  title: string;
  nominee: string | null;
}

export type ParsedImport =
  | { success: true; rows: ImportRow[] }
  | { success: false; errors: ImportError[] };

export interface FilmMatch {
  title: string;
  film: Nullable<Film>;
  candidates: TmdbFilmResult[];
  searchFailed: boolean;
}

export interface ImportPreview {
  year: number;
  rows: ImportRow[];
  filmMatches: FilmMatch[];
  skippedCategories: string[];
}

export type ImportPreviewResult =
  | { status: 'ready'; preview: ImportPreview }
  | { status: 'invalid'; errors: ImportError[] }
  | { status: 'failed'; message: string };

export interface ImportedNomination {
  categorySlug: string;
  filmImdbId: string;
  nominee: string | null;
}

export type ImportSaveResult =
  | {
      success: true;
      nominationCount: number;
      savedCategories: string[];
      skippedCategories: string[];
    }
  | { success: false; message: string };
