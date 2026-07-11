import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(url, key);

export type DateStatus = 'yes' | 'maybe' | 'no';

export interface Response {
  id: string;
  name: string;
  dates: Record<string, DateStatus> | null;
  bringing: string | null;
  plus_one: string | null;
  note: string | null;
  updated_at: string;
}

export interface StickyNote {
  id: string;
  author: string;
  text: string;
  color: string;
  rotation: number;
  created_at: string;
}

export interface ErikThank {
  id: string;
  name: string;
  thanked_at: string;
}
