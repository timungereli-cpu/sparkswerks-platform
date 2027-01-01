import { createClient } from '@supabase/supabase-js';

// Sign-in is handled by Supabase. The address and publishable key are public
// values (they ship in every visitor's browser) and come from `.env.production`.
// Build with VITE_AUTH=off for a copy with no sign-in, such as the Claude preview.

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_KEY;

export const authOff = import.meta.env.VITE_AUTH === 'off' || (import.meta.env.DEV && !(url && key));
export const authConfigured = !!(url && key);

// Who is signed in, for code outside React (the shared-data layer).
export const authSession = { member: null };

export const supabase = authConfigured && !authOff ? createClient(url, key) : null;

// Calls the `team` edge function. Resolves its JSON, or { error } with a message to show.
export const team = async (action, payload = {}) => {
  try {
    const { data, error } = await supabase.functions.invoke('team', { body: { action, ...payload } });
    if (error) {
      let message = '';
      try { message = (await error.context.json()).error; } catch (err) { /* no readable body */ }
      return { error: message || 'Could not reach the server. Check your connection and try again.', offline: !message };
    }
    return data || {};
  } catch (err) {
    return { error: 'Could not reach the server. Check your connection and try again.', offline: true };
  }
};
