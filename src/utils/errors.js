/** Turns network / Supabase errors into a message a user can understand. */
export function friendlyError(error) {
  const message = (error && (error.message || String(error))) || 'Something went wrong.';
  if (/network request failed|failed to fetch|network error/i.test(message)) {
    return 'No internet connection. Check your connection and try again.';
  }
  if (/invalid login credentials/i.test(message)) {
    return 'Wrong email or password.';
  }
  if (/email not confirmed/i.test(message)) {
    return 'Please confirm your email first. Check your inbox.';
  }
  if (/user already registered/i.test(message)) {
    return 'An account with this email already exists. Try logging in.';
  }
  if (/relation .* does not exist|could not find the table/i.test(message)) {
    return 'The database tables are missing. Run supabase/schema.sql in your Supabase project.';
  }
  return message;
}
