// A small shop as its import lines: each file under src/app, and the files of the project it
// imports. Both versions were built in a new project.
export interface ProjectFile {
  readonly path: string;
  readonly imports: readonly string[];
}

/** Everybody takes what it needs from where it was first written: the cart's folder. */
export const TANGLED: readonly ProjectFile[] = [
  { path: 'app.ts', imports: ['shared/header/header'] },
  {
    path: 'app.routes.ts',
    imports: [
      'catalogue/book-list/book-list',
      'orders/order-list/order-list',
      'cart/cart-page/cart-page',
    ],
  },
  { path: 'cart/cart-page/cart-page.ts', imports: ['cart/cart-store'] },
  { path: 'cart/cart-store.ts', imports: [] },
  { path: 'cart/price.ts', imports: [] },
  { path: 'catalogue/book-list/book-list.ts', imports: ['cart/cart-store'] },
  { path: 'orders/order-list/order-list.ts', imports: ['cart/price'] },
  { path: 'shared/header/header.ts', imports: ['cart/cart-store'] },
];

/** The same project, with what others use moved down into shared/. */
export const RULED: readonly ProjectFile[] = [
  { path: 'app.ts', imports: ['shared/header/header'] },
  {
    path: 'app.routes.ts',
    imports: [
      'catalogue/book-list/book-list',
      'orders/order-list/order-list',
      'cart/cart-page/cart-page',
    ],
  },
  { path: 'cart/cart-page/cart-page.ts', imports: ['shared/cart-store'] },
  { path: 'catalogue/book-list/book-list.ts', imports: ['shared/cart-store'] },
  { path: 'orders/order-list/order-list.ts', imports: ['shared/price'] },
  { path: 'shared/cart-store.ts', imports: [] },
  { path: 'shared/header/header.ts', imports: ['shared/cart-store'] },
  { path: 'shared/price.ts', imports: [] },
];

const folderOf = (path: string) => (path.includes('/') ? path.split('/')[0]! : '');

/**
 * The rule: the files directly in src/app may import anything, a feature may import itself and
 * shared/, and shared/ imports only shared/.
 */
export function breaksTheRule(from: string, to: string): boolean {
  const source = folderOf(from);
  return source !== '' && folderOf(to) !== source && folderOf(to) !== 'shared';
}

/** The files outside a folder that import from it: without the folder they cannot compile. */
export function brokenWithout(files: readonly ProjectFile[], folder: string): string[] {
  return files
    .filter(
      (file) =>
        folderOf(file.path) !== folder && file.imports.some((path) => folderOf(path) === folder),
    )
    .map((file) => file.path);
}
