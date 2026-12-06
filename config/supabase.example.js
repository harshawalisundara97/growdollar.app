import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Example Supabase configuration
// Copy this file to supabase.js and replace with your actual project values.
// Get these from: Supabase Dashboard > Project Settings > API

const SUPABASE_URL = 'YOUR_SUPABASE_PROJECT_URL';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

// The contexts check this before calling Supabase. It must be exported,
// otherwise the auth listener is never registered and login never completes.
export const isSupabaseConfigured =
  !SUPABASE_URL.startsWith('YOUR_') && !SUPABASE_ANON_KEY.startsWith('YOUR_');

// createClient rejects non-URL strings, so use a harmless placeholder until
// real values are filled in (no request is made while unconfigured).
export const supabase = createClient(
  isSupabaseConfigured ? SUPABASE_URL : 'https://placeholder.supabase.co',
  isSupabaseConfigured ? SUPABASE_ANON_KEY : 'placeholder-anon-key',
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      // Only browsers receive the e-mail confirmation redirect in the URL.
      detectSessionInUrl: Platform.OS === 'web',
    },
  }
);

export default supabase;
