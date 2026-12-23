import { provideRouter, Routes, withComponentInputBinding } from '@angular/router';
import { FruitList } from './fruit-list';

export const fruitRoutes: Routes = [{ path: 'fruit', component: FruitList }];

// In app.config.ts, add this to providers.
export const fruitRouter = provideRouter(fruitRoutes, withComponentInputBinding());
