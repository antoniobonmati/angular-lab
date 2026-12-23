import { minLength, required, schema } from '@angular/forms/signals';

/** The one place that says what a username is. */
export const usernameRules = schema<string>((username) => {
  required(username, { message: 'Enter a username.' });
  minLength(username, 5, { message: 'Use at least 5 letters.' });
});
