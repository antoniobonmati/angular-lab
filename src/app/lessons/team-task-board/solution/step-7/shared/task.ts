export type Column = 'todo' | 'doing' | 'done';

/** What the form fills in. */
export interface TaskDraft {
  readonly title: string;
  readonly person: string;
  readonly column: Column;
}

/** A task of the board: the server gives it its id. */
export interface Task extends TaskDraft {
  readonly id: number;
  /** A task added here keeps its first id as its key: a list that tracks it does not redraw. */
  readonly key?: number;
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
