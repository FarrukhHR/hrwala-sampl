import { supabase } from '../supabase';

const listeners = new Set<() => void>();
let stop: (() => void) | undefined;

/** One database channel shared by every mounted application/status view. */
export function subscribeApplicationUpdates(listener: () => void): () => void {
  listeners.add(listener);
  if (!stop) {
    const notify = () => { for (const update of [...listeners]) update(); };
    const channel = supabase.channel('hrwala-application-status-updates')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'hrwala_job_applications' }, notify)
      .subscribe(status => { if (status === 'SUBSCRIBED') notify(); });
    // Recover from missed events, sleeping tabs and interrupted connections.
    const refreshVisible = () => { if (!document.hidden) notify(); };
    const timer = window.setInterval(refreshVisible, 5000);
    window.addEventListener('online', refreshVisible);
    window.addEventListener('focus', refreshVisible);
    document.addEventListener('visibilitychange', refreshVisible);
    stop = () => {
      window.clearInterval(timer);
      window.removeEventListener('online', refreshVisible);
      window.removeEventListener('focus', refreshVisible);
      document.removeEventListener('visibilitychange', refreshVisible);
      void supabase.removeChannel(channel);
    };
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size && stop) { stop(); stop = undefined; }
  };
}
