import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import type { Response } from './supabase';

export function useResponses() {
  const [responses, setResponses] = useState<Response[]>([]);

  useEffect(() => {
    let active = true;
    const fetchResponses = () => {
      supabase
        .from('responses')
        .select('*')
        .order('updated_at', { ascending: true })
        .then(({ data }) => { if (active && data) setResponses(data as Response[]); });
    };

    fetchResponses();

    const channel = supabase
      .channel(`responses-live-${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'responses' }, fetchResponses)
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  return responses;
}
