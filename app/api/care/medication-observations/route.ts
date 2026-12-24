
import { NextRequest, NextResponse } from "next/server";
import { hasHouseholdAccess } from "@/lib/household-auth";
import { supabaseAdmin } from "@/lib/supabase-admin";

async function getHousehold() {
  const { data, error } = await supabaseAdmin
    .from("household")
    .select("id")
    .limit(1)
    .single();

  if (error || !data) return null;
  return data;
}

export async function GET(request: NextRequest) {
  if (!(await hasHouseholdAccess())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const household = await getHousehold();
  if (!household) {
    return NextResponse.json({ error: "Household not found" }, { status: 404 });
  }

  const medicationId = request.nextUrl.searchParams.get("medicationId");

  let query = supabaseAdmin
    .from("medication_observations")
    .select(`
      id,
      medication_id,
      observed_at,
      observation,
      recorded_by
    `)
    .order("observed_at", { ascending: false });

  if (medicationId) {
    const { data: medication } = await supabaseAdmin
      .from("medications")
      .select("id")
      .eq("id", medicationId)
      .eq("household_id", household.id)
      .maybeSingle();

    if (!medication) {
      return NextResponse.json({ error: "Medication not found" }, { status: 404 });
    }

    query = query.eq("medication_id", medicationId);
  } else {
    const { data: medications, error: medicationError } = await supabaseAdmin
      .from("medications")
      .select("id")
      .eq("household_id", household.id);

    if (medicationError) {
      return NextResponse.json({ error: medicationError.message }, { status: 500 });
    }

    const medicationIds = (medications ?? []).map((medication) => medication.id);

    if (medicationIds.length === 0) {
      return NextResponse.json({ observations: [] });
    }

    query = query.in("medication_id", medicationIds);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ observations: data ?? [] });
}

export async function POST(request: NextRequest) {
  if (!(await hasHouseholdAccess())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const household = await getHousehold();
  if (!household) {
    return NextResponse.json({ error: "Household not found" }, { status: 404 });
  }

  const body = await request.json();

  const medicationId =
    typeof body.medicationId === "string" ? body.medicationId : "";
  const observation =
    typeof body.observation === "string" ? body.observation.trim() : "";
  const recordedBy = body.recordedBy;
  const observedAt = body.observedAt || new Date().toISOString();

  if (!medicationId || !observation || observation.length > 5000) {
    return NextResponse.json(
      { error: "A medication and an observation (maximum 5000 characters) are required." },
      { status: 400 }
    );
  }

  if (!["Joyee", "Wae Vern"].includes(recordedBy)) {
    return NextResponse.json({ error: "Invalid owner" }, { status: 400 });
  }

  if (Number.isNaN(Date.parse(observedAt))) {
    return NextResponse.json({ error: "Invalid observation date" }, { status: 400 });
  }

  const { data: medication } = await supabaseAdmin
    .from("medications")
    .select("id")
    .eq("id", medicationId)
    .eq("household_id", household.id)
    .maybeSingle();

  if (!medication) {
    return NextResponse.json({ error: "Medication not found" }, { status: 404 });
  }

  const { data, error } = await supabaseAdmin
    .from("medication_observations")
    .insert({
      medication_id: medicationId,
      observed_at: observedAt,
      observation,
      recorded_by: recordedBy,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ observation: data }, { status: 201 });
}
