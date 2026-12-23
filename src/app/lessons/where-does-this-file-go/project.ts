// A small shop, as two lists of paths under src/app: the same files, grouped two ways. Both
// were made with `ng generate` in a new project; tests and style files are left out.
export interface ProjectFile {
  readonly byType: string;
  readonly byFeature: string;
  /** Adding a Cancel button to an order edits this file. */
  readonly changes?: boolean;
}

const same = (path: string): ProjectFile => ({ byType: path, byFeature: path });

export const FILES: readonly ProjectFile[] = [
  same('app.config.ts'),
  same('app.html'),
  same('app.routes.ts'),
  same('app.ts'),
  {
    byType: 'components/book-list/book-list.html',
    byFeature: 'catalogue/book-list/book-list.html',
  },
  { byType: 'components/book-list/book-list.ts', byFeature: 'catalogue/book-list/book-list.ts' },
  { byType: 'models/book.ts', byFeature: 'catalogue/book.ts' },
  { byType: 'services/books-api.ts', byFeature: 'catalogue/books-api.ts' },
  { byType: 'components/cart-page/cart-page.html', byFeature: 'cart/cart-page/cart-page.html' },
  { byType: 'components/cart-page/cart-page.ts', byFeature: 'cart/cart-page/cart-page.ts' },
  { byType: 'services/cart-store.ts', byFeature: 'cart/cart-store.ts' },
  {
    byType: 'components/order-list/order-list.html',
    byFeature: 'orders/order-list/order-list.html',
    changes: true,
  },
  {
    byType: 'components/order-list/order-list.ts',
    byFeature: 'orders/order-list/order-list.ts',
    changes: true,
  },
  { byType: 'services/order-store.ts', byFeature: 'orders/order-store.ts', changes: true },
  { byType: 'models/order.ts', byFeature: 'orders/order.ts', changes: true },
  { byType: 'services/orders-api.ts', byFeature: 'orders/orders-api.ts', changes: true },
  { byType: 'pipes/money-pipe.ts', byFeature: 'shared/money-pipe.ts' },
];

/** The folders directly inside src/app that hold these paths. */
export function foldersOf(paths: readonly string[]): string[] {
  const folders = paths.filter((path) => path.includes('/')).map((path) => path.split('/')[0]!);
  return [...new Set(folders)].sort().map((folder) => `${folder}/`);
}
