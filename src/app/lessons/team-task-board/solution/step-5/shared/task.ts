export type Column = 'todo' | 'doing' | 'done';

export interface Task {
  readonly id: number;
  readonly title: string;
  readonly person: string;
  readonly column: Column;
}

export interface BoardColumn {
  readonly id: Column;
  readonly name: string;
}

export const COLUMNS: readonly BoardColumn[] = [
  { id: 'todo', name: 'To do' },
  { id: 'doing', name: 'Doing' },
  { id: 'done', name: 'Done' },
];

// Made-up names: there are no accounts.
export const PEOPLE = ['Ada', 'Ben', 'Cleo'];
