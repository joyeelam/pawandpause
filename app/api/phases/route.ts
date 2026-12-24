
import { NextRequest, NextResponse } from "next/server";
import { hasHouseholdAccess } from "@/lib/household-auth";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

async function getHouseholdId() {
  const { data, error } = await supabaseAdmin
    .from("household")
    .select("id")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error("No household found.");
  return data.id as string;
}

export async function GET() {
  if (!(await hasHouseholdAccess())) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  try {
    const householdId = await getHouseholdId();

    const { data, error } = await supabaseAdmin
      .from("programme_phases")
      .select("id,phase_number,title,description,status,starts_on,ends_on")
      .eq("household_id", householdId)
      .order("phase_number", { ascending: true });

    if (error) throw error;

    return NextResponse.json({ phases: data ?? [] });
  } catch (error) {
    console.error("GET /api/phases failed:", error);
    return NextResponse.json(
      { error: "Could not load programme phases." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  if (!(await hasHouseholdAccess())) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  try {
    const body: unknown = await request.json();

    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    const input = body as { phaseId?: unknown; status?: unknown };
    const phaseId = typeof input.phaseId === "string" ? input.phaseId : "";
    const allowedStatuses = [
      "not_started",
      "active",
      "mastered",
      "needs_repetition",
      "regressed",
      "paused",
    ];

    if (!phaseId || typeof input.status !== "string" ||
        !allowedStatuses.includes(input.status)) {
      return NextResponse.json({ error: "Invalid phase update." }, { status: 400 });
    }

    const householdId = await getHouseholdId();

    const { data, error } = await supabaseAdmin
      .from("programme_phases")
      .update({ status: input.status })
      .eq("id", phaseId)
      .eq("household_id", householdId)
      .select("id,phase_number,title,description,status,starts_on,ends_on")
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      return NextResponse.json({ error: "Phase not found." }, { status: 404 });
    }

    return NextResponse.json({ phase: data });
  } catch (error) {
    console.error("PATCH /api/phases failed:", error);
    return NextResponse.json(
      { error: "Could not update programme phase." },
      { status: 500 }
    );
  }
}
