import { minLength, required, schema } from '@angular/forms/signals';

export const username = schema<string>((name) => {
  required(name, { message: 'Enter a username.' });
  minLength(name, 3, { message: 'Use at least 3 letters.' });
});
