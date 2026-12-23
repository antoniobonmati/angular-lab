export interface Book {
  readonly id: number;
  readonly title: string;
}

export const BOOKS: readonly Book[] = [
  { id: 1, title: 'Frankenstein' },
  { id: 2, title: 'Dracula' },
  { id: 3, title: 'Emma' },
];
