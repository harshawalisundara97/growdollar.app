import { isSupabaseConfigured, supabase } from '../config/supabase.example';

it('reports the example config as unconfigured and still creates a client', () => {
  expect(isSupabaseConfigured).toBe(false);
  expect(supabase).toBeTruthy();
  expect(typeof supabase.from).toBe('function');
});
