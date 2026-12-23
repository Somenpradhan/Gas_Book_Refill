import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

const key = env.supabaseServiceRoleKey || env.supabaseAnonKey;

export const isSupabaseConfigured = Boolean(env.supabaseUrl && key);
export const hasSupabaseServiceRole = Boolean(env.supabaseUrl && env.supabaseServiceRoleKey);

export const supabaseAdmin = isSupabaseConfigured
  ? createClient(env.supabaseUrl, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })
  : null;

