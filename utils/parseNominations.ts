import type {
  ImportError,
  ImportRow,
  ParsedImport
} from '@/types/nominationImport';
import type { Category } from '@/types/nominations';

interface TextRecord {
  line: number;
  cells: string[];
  unclosedQuote: boolean;
}

export const normalizeText = (text: string) => text.trim().toLowerCase();

const splitRecords = (text: string): TextRecord[] => {
  const separator = text.includes('\t') ? '\t' : ',';
  const records: TextRecord[] = [];
  let line = 1;
  let record: TextRecord = { line, cells: [], unclosedQuote: false };
  let cell = '';
  let quoted = false;

  const endCell = () => {
    record.cells.push(cell.trim());
    cell = '';
  };
  const endRecord = () => {
    endCell();
    records.push({ ...record, unclosedQuote: quoted });
    record = { line, cells: [], unclosedQuote: false };
  };

  const characters = text.replace(/\r\n?/g, '\n');
  for (let i = 0; i < characters.length; i++) {
    const character = characters[i];
    if (character === '\n') line++;

    if (quoted) {
      if (character !== '"') {
        cell += character;
      } else if (characters[i + 1] === '"') {
        cell += '"';
        i++;
      } else {
        quoted = false;
      }
    } else if (character === '"' && cell.trim() === '') {
      quoted = true;
    } else if (character === separator) {
      endCell();
    } else if (character === '\n') {
      endRecord();
    } else {
      cell += character;
    }
  }
  endRecord();

  return records.filter(
    ({ cells, unclosedQuote }) => unclosedQuote || cells.some(Boolean)
  );
};

const isHeader = ({ cells: [category] }: TextRecord) =>
  normalizeText(category) === 'category';

export const parseNominations = (
  text: string,
  categories: Pick<Category, 'slug' | 'name'>[]
): ParsedImport => {
  const findCategory = (category: string) =>
    categories.find(({ slug, name }) =>
      [slug, name].map(normalizeText).includes(normalizeText(category))
    );

  const [first, ...rest] = splitRecords(text);
  const records =
    first && !findCategory(first.cells[0]) && isHeader(first)
      ? rest
      : [first, ...rest].filter(Boolean);
  if (records.length === 0) {
    return {
      success: false,
      errors: [{ line: 1, message: 'No nominations found.' }]
    };
  }

  const rows: ImportRow[] = [];
  const errors: ImportError[] = [];
  const firstLines = new Map<string, number>();

  records.forEach(({ line, cells, unclosedQuote }) => {
    const [categoryText, title = '', nominee = '', ...extra] = cells;
    const category = findCategory(categoryText);
    const addError = (message: string) => errors.push({ line, message });

    if (unclosedQuote) return addError('A quote is opened but never closed.');
    if (!categoryText) addError('Category is missing.');
    else if (!category) addError(`Unknown category "${categoryText}".`);
    if (!title) addError('Title is missing.');
    if (extra.some(Boolean)) {
      addError(
        'More than three columns. Put quotes around text that contains commas.'
      );
    }
    if (!category || !title) return;

    const key = JSON.stringify([category.slug, title, nominee].map(normalizeText));
    const firstLine = firstLines.get(key);
    if (firstLine) {
      return addError(`Same category, title and nominee as line ${firstLine}.`);
    }
    firstLines.set(key, line);
    rows.push({
      line,
      categorySlug: category.slug,
      title,
      nominee: nominee || null
    });
  });

  return errors.length > 0
    ? { success: false, errors }
    : { success: true, rows };
};
