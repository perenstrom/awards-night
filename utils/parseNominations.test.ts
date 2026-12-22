import { parseNominations } from './parseNominations';

const categories = [
  { slug: 'best-picture', name: 'Best Picture' },
  { slug: 'best-director', name: 'Best Director' }
];

const parse = (text: string) => parseNominations(text, categories);

const row = (
  line: number,
  categorySlug: string,
  title: string,
  nominee: string | null
) => ({ line, categorySlug, title, nominee });

const errors = (...expected: [line: number, message: string][]) => ({
  success: false,
  errors: expected.map(([line, message]) => ({ line, message }))
});

describe('parseNominations', () => {
  it.each([
    [
      'tabs',
      'Best Picture\tGoodbye, Mister Turnip\t\nBest Director\tEmma\tAnn Lee'
    ],
    [
      'commas',
      'Best Picture,"Goodbye, Mister Turnip",\nBest Director,Emma,Ann Lee'
    ]
  ])('parses rows separated by %s', (_, text) => {
    expect(parse(text)).toEqual({
      success: true,
      rows: [
        row(1, 'best-picture', 'Goodbye, Mister Turnip', null),
        row(2, 'best-director', 'Emma', 'Ann Lee')
      ]
    });
  });

  it('matches categories by name or slug, ignoring case and surrounding whitespace', () => {
    expect(parse(' best PICTURE \tEmma\nBEST-DIRECTOR\tEmma')).toEqual({
      success: true,
      rows: [
        row(1, 'best-picture', 'Emma', null),
        row(2, 'best-director', 'Emma', null)
      ]
    });
  });

  it('skips a header and blank lines, and still counts them in line numbers', () => {
    expect(
      parse('Category\tTitle\tNominee\r\n\r\nBest Picture\tEmma\r\n')
    ).toEqual({ success: true, rows: [row(3, 'best-picture', 'Emma', null)] });
  });

  it('only skips a header on the first line', () => {
    expect(parse('Best Picture,Emma\nCategory,Title,Nominee')).toEqual(
      errors([2, 'Unknown category "Category".'])
    );
  });

  it.each([
    [',Film,Ann', 'Category is missing.'],
    ['Bst Picture,Title,Ann', 'Unknown category "Bst Picture".']
  ])('does not take the bad first row "%s" for a header', (row, message) => {
    expect(parse(`${row}\nBest Picture,Emma`)).toEqual(errors([1, message]));
  });

  it('reads escaped quotes and line breaks inside quotes', () => {
    expect(
      parse(
        'Best Picture, "The ""Real"" One","Ann\nLee"\nBest Director,Emma,Bo'
      )
    ).toEqual({
      success: true,
      rows: [
        row(1, 'best-picture', 'The "Real" One', 'Ann\nLee'),
        row(3, 'best-director', 'Emma', 'Bo')
      ]
    });
  });

  it('lists every problem with its line number', () => {
    expect(
      parse(
        [
          'Best Picture,Emma,Ann',
          ',Emma,Ann',
          'Best Picture,,Ann',
          'Best Hat,Emma,Ann',
          'best-picture,emma, ann '
        ].join('\n')
      )
    ).toEqual(
      errors(
        [2, 'Category is missing.'],
        [3, 'Title is missing.'],
        [4, 'Unknown category "Best Hat".'],
        [5, 'Same category, title and nominee as line 1.']
      )
    );
  });

  it('refuses extra columns instead of dropping part of a nominee', () => {
    expect(parse('Best Picture,Emma,Ann Lee, Bo Ek')).toEqual(
      errors([
        1,
        'More than three columns. Put quotes around text that contains commas.'
      ])
    );
    expect(parse('Best Picture\tEmma\tAnn Lee\t\t')).toMatchObject({
      success: true
    });
  });

  it('refuses a quote that is never closed', () => {
    expect(parse('Best Picture,Emma\nBest Picture,"Anna,Bo\n')).toEqual(
      errors([2, 'A quote is opened but never closed.'])
    );
  });

  it.each(['', ' \n ', 'Category,Title,Nominee'])(
    'refuses a paste without nominations: "%s"',
    (text) => {
      expect(parse(text)).toEqual(errors([1, 'No nominations found.']));
    }
  );
});
