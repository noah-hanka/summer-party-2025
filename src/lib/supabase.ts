import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(url, key);

export interface Response {
  id: string;
  name: string;
  dates: string[];
  bringing: string | null;
  note: string | null;
  updated_at: string;
}
