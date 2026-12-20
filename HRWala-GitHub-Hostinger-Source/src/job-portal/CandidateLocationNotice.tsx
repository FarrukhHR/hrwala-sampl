import { useEffect, useState } from "react";
import { supabase } from "../supabase";
export default function CandidateLocationNotice() {
  const [notice, setNotice] = useState<{ id: string; message: string } | null>(null);
  useEffect(() => {
    let active = true;
    void supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) return;
      const result = await supabase
        .from("hrwala_profile_notices")
        .select("id,message")
        .eq("user_id", data.session.user.id)
        .is("dismissed_at", null)
        .order("created_at", { ascending: false })
        .limit(1);
      if (active && !result.error) setNotice(result.data?.[0] || null);
    });
    return () => {
      active = false;
    };
  }, []);
  if (!notice) return null;
  return (
    <aside className="candidate-location-notice" role="status">
      <p>{notice.message}</p>
      <button
        type="button"
        aria-label="Dismiss address update notification"
        onClick={async () => {
          const { error } = await supabase
            .from("hrwala_profile_notices")
            .update({ dismissed_at: new Date().toISOString() })
            .eq("id", notice.id);
          if (!error) setNotice(null);
        }}
      >
        ×
      </button>
    </aside>
  );
}
