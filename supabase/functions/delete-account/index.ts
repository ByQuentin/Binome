import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Méthode non autorisée." }), { status: 405, headers: corsHeaders });

  try {
    const authorization = req.headers.get("Authorization") ?? "";
    const token = authorization.replace(/^Bearer\s+/i, "").trim();
    if (!token) return new Response(JSON.stringify({ error: "Session requise." }), { status: 401, headers: corsHeaders });

    const body = await req.json().catch(() => ({}));
    if (body?.confirmation !== "SUPPRIMER MON COMPTE") {
      return new Response(JSON.stringify({ error: "Confirmation invalide." }), { status: 400, headers: corsHeaders });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceKey) throw new Error("Configuration serveur incomplète.");

    const authClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY") ?? serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const { data: { user }, error: authError } = await authClient.auth.getUser(token);
    if (authError || !user) return new Response(JSON.stringify({ error: "Session invalide ou expirée. Reconnectez-vous." }), { status: 401, headers: corsHeaders });

    const adminClient = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: profile, error: profileError } = await adminClient
      .from("profiles").select("role").eq("id", user.id).maybeSingle();
    if (profileError) throw profileError;

    if (profile?.role === "admin") {
      const { count, error: countError } = await adminClient
        .from("profiles").select("id", { count: "exact", head: true }).eq("role", "admin");
      if (countError) throw countError;
      if ((count ?? 0) <= 1) {
        return new Response(JSON.stringify({ error: "Le dernier compte administrateur ne peut pas être supprimé depuis l’application. Contactez contact@byquentin.fr." }), { status: 409, headers: corsHeaders });
      }
    }

    const { error: deleteError } = await adminClient.auth.admin.deleteUser(user.id, false);
    if (deleteError) throw deleteError;

    return new Response(JSON.stringify({ success: true }), { status: 200, headers: corsHeaders });
  } catch (error) {
    console.error("delete-account:", error);
    return new Response(JSON.stringify({ error: "La suppression du compte a échoué. Contactez contact@byquentin.fr." }), { status: 500, headers: corsHeaders });
  }
});
