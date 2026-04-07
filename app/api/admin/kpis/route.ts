import { isAdminRequest } from "@/lib/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(): Promise<NextResponse> {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase admin is not configured" },
      { status: 500 },
    );
  }

  // Basic KPIs from classification logs (if table exists).
  const since = new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString();
  const { data: recent, error } = await supabase
    .from("classification_logs")
    .select("id, created_at")
    .gte("created_at", since);
  if (error) {
    return NextResponse.json(
      { error: "Failed to load KPIs" },
      { status: 500 },
    );
  }

  const now = Date.now();
  const last24h = recent.filter(
    (r) => now - new Date(r.created_at).getTime() <= 1000 * 60 * 60 * 24,
  ).length;

  return NextResponse.json({
    windowDays: 7,
    classifications7d: recent.length,
    classifications24h: last24h,
  });
}

