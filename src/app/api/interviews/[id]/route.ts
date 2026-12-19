import { createClient } from "@/shared/supabase/server";
import { checkRequest, json } from "@/features/auth/lib/auth-http";

/** Discard an unfinished session. Its answers are removed by the database cascade. */
export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const failure = checkRequest(request);
  if (failure) return failure;

  try {
    const { id } = await context.params;
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return json({ error: "Invalid interview session ID." }, 400);
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return json({ error: "Please sign in to discard this interview session." }, 401);

    // The status filter keeps completed results safe even if the session ends in another tab.
    const { data: deleted, error } = await supabase.from("interview_sessions").delete()
      .eq("id", id).eq("user_id", user.id).eq("status", "in_progress").select("id").maybeSingle();
    if (error) return json({ error: "Could not discard the interview session. Please try again." }, 500);
    if (!deleted) return json({ error: "This interview session was not found or has already ended." }, 409);
    return json({ deleted: true });
  } catch (error) {
    console.error("Interview discard failed", error);
    return json({ error: "Discard service is temporarily unavailable." }, 503);
  }
}
