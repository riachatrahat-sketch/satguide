import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { toCsv } from "@/lib/csv";

const EXPORTS: Record<string, { table: string; columns: string[] }> = {
  users: { table: "profiles", columns: ["email", "full_name", "target_score", "test_date", "time_zone", "marketing_opt_in", "created_at"] },
  "tutor-requests": {
    table: "tutor_requests",
    columns: ["name", "email", "target_score", "test_date", "time_zone", "budget", "provider", "notes", "status", "created_at"],
  },
};

export async function GET(_req: Request, { params }: { params: { kind: string } }) {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const spec = EXPORTS[params.kind];
  if (!spec) return NextResponse.json({ error: "not found" }, { status: 404 });

  const supabase = createClient();
  const { data } = await supabase.from(spec.table).select(spec.columns.join(",")).order("created_at", { ascending: false });
  return new NextResponse(toCsv((data ?? []) as unknown as Record<string, unknown>[], spec.columns), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="satguide-${params.kind}.csv"`,
    },
  });
}
