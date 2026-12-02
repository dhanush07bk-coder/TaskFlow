
import { createClient } from '@supabase/supabase-js';

const DEFAULT_SUPABASE_URL = 'https://bbgunezhutmbtqhyviiz.supabase.co';
const SUPABASE_KEY_STORAGE = 'TASKFLOW_SUPABASE_KEY';

const SUPABASE_PROJECT_URL =
  import.meta.env.VITE_SUPABASE_URL?.trim() || DEFAULT_SUPABASE_URL;

export const getSupabaseAnonKey = (): string => {
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
  if (envKey) return envKey;
  if (typeof window !== 'undefined') {
    return window.localStorage.getItem(SUPABASE_KEY_STORAGE)?.trim() || '';
  }
  return '';
};

export const saveSupabasePublishableKey = (key: string) => {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(SUPABASE_KEY_STORAGE, key.trim());
  }
};

export const isSupabaseConfigured = () => {
  return Boolean(SUPABASE_PROJECT_URL && getSupabaseAnonKey());
};

const initialAnonKey = getSupabaseAnonKey();
if (!initialAnonKey) {
  console.error('TaskFlow: Supabase publishable key is missing.');
}

export const supabase = createClient(
  SUPABASE_PROJECT_URL,
  initialAnonKey || 'missing-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);

export async function testSupabaseConnection(overrideKey?: string) {
  const keyToUse = overrideKey?.trim() || getSupabaseAnonKey();
  if (!SUPABASE_PROJECT_URL || !keyToUse) {
    return {
      success: false,
      message: 'Supabase publishable key is missing. Check .env.local.',
    };
  }

  const client = overrideKey?.trim()
    ? createClient(SUPABASE_PROJECT_URL, keyToUse, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : supabase;

  try {
    const { error } = await client
      .from('tasks')
      .select('id', { count: 'exact', head: true });

    if (error) {
      return {
        success: false,
        message: `Supabase connection error: ${error.message}`,
      };
    }

    return {
      success: true,
      message: 'Successfully connected to Supabase!',
    };
  } catch (err) {
    return {
      success: false,
      message: `Connection failed: ${err instanceof Error ? err.message : 'Unknown error'
        }`,
    };
  }
}
