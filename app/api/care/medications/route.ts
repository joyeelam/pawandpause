
import { NextRequest, NextResponse } from "next/server";
import { hasHouseholdAccess } from "@/lib/household-auth";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

async function getHousehold() {
  const { data, error } = await supabaseAdmin
    .from("household")
    .select("id")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error("Household not found.");

  return data;
}

export async function GET() {
  if (!(await hasHouseholdAccess())) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  try {
    const household = await getHousehold();

    const { data, error } = await supabaseAdmin
      .from("medications")
      .select("*")
      .eq("household_id", household.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    const today = new Date().toLocaleDateString("en-CA", {
        timeZone: "Asia/Kuala_Lumpur",
      });
      
      const medications = (data ?? []).map(medication => ({
        ...medication,
        active: !medication.ended_on || medication.ended_on > today,
      }));
      
      return NextResponse.json({ medications });
  } catch (error) {
    console.error("GET medications failed:", error);
    return NextResponse.json(
      { error: "Could not load medications." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  if (!(await hasHouseholdAccess())) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  try {
    const body: unknown = await request.json();

    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    const input = body as {
      name?: unknown;
      instructions?: unknown;
      prescribedBy?: unknown;
      startedOn?: unknown;
      endedOn?: unknown;
    };

    const name = typeof input.name === "string" ? input.name.trim() : "";
    const instructions = typeof input.instructions === "string"
      ? input.instructions.trim()
      : "";
    const prescribedBy = typeof input.prescribedBy === "string"
      ? input.prescribedBy.trim()
      : "";
    const startedOn = typeof input.startedOn === "string"
      ? input.startedOn
      : "";
    const endedOn = typeof input.endedOn === "string" && input.endedOn
      ? input.endedOn
      : null;

    if (
      !name ||
      name.length > 150 ||
      instructions.length > 2000 ||
      prescribedBy.length > 150 ||
      !startedOn ||
      Number.isNaN(Date.parse(startedOn)) ||
      (endedOn && Number.isNaN(Date.parse(endedOn)))
    ) {
      return NextResponse.json(
        { error: "Please provide valid medication details." },
        { status: 400 }
      );
    }

    if (endedOn && endedOn < startedOn) {
      return NextResponse.json(
        { error: "End date cannot be before the start date." },
        { status: 400 }
      );
    }

    const household = await getHousehold();

    const { data, error } = await supabaseAdmin
      .from("medications")
      .insert({
        household_id: household.id,
        name,
        instructions: instructions || null,
        prescribed_by: prescribedBy || null,
        started_on: startedOn,
        ended_on: endedOn,
        active:
            !endedOn ||
            endedOn >
                new Date().toLocaleDateString("en-CA", {
                timeZone: "Asia/Kuala_Lumpur",
                }),
      })
      .select("*")
      .single();

    if (error) throw error;

    return NextResponse.json({ medication: data }, { status: 201 });
  } catch (error) {
    console.error("POST medications failed:", error);
    return NextResponse.json(
      { error: "Could not create medication." },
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
  
      const input = body as {
        action?: unknown;
        medicationId?: unknown;
        endedOn?: unknown;
        name?: unknown;
        instructions?: unknown;
        prescribedBy?: unknown;
        startedOn?: unknown;
      };
  
      const medicationId =
        typeof input.medicationId === "string" ? input.medicationId : "";
  
      if (!medicationId) {
        return NextResponse.json(
          { error: "Medication ID is required." },
          { status: 400 }
        );
      }
  
      const household = await getHousehold();
  
      // Stop medication action
      if (input.action === "stop") {
        const endedOn =
          typeof input.endedOn === "string" ? input.endedOn : "";
  
        if (!endedOn || Number.isNaN(Date.parse(endedOn))) {
          return NextResponse.json(
            { error: "Invalid end date." },
            { status: 400 }
          );
        }
  
        const { data, error } = await supabaseAdmin
          .from("medications")
          .update({ active: false, ended_on: endedOn })
          .eq("id", medicationId)
          .eq("household_id", household.id)
          .select("*")
          .single();
  
        if (error) throw error;
  
        return NextResponse.json({ medication: data });
      }
  
      // Edit medication details
      if (input.action !== "edit") {
        return NextResponse.json(
          { error: "Invalid medication action." },
          { status: 400 }
        );
      }
  
      const name = typeof input.name === "string" ? input.name.trim() : "";
      const instructions =
        typeof input.instructions === "string" ? input.instructions.trim() : "";
      const prescribedBy =
        typeof input.prescribedBy === "string" ? input.prescribedBy.trim() : "";
      const startedOn =
        typeof input.startedOn === "string" ? input.startedOn : "";
      const endedOn =
        typeof input.endedOn === "string" && input.endedOn
          ? input.endedOn
          : null;
  
      if (
        !name ||
        name.length > 150 ||
        instructions.length > 2000 ||
        prescribedBy.length > 150 ||
        !startedOn ||
        Number.isNaN(Date.parse(startedOn)) ||
        (endedOn && Number.isNaN(Date.parse(endedOn))) ||
        (endedOn && endedOn < startedOn)
      ) {
        return NextResponse.json(
          { error: "Please provide valid medication details." },
          { status: 400 }
        );
      }
  
      const today = new Date().toLocaleDateString("en-CA", {
        timeZone: "Asia/Kuala_Lumpur",
      });
  
      const { data, error } = await supabaseAdmin
        .from("medications")
        .update({
          name,
          instructions: instructions || null,
          prescribed_by: prescribedBy || null,
          started_on: startedOn,
          ended_on: endedOn,
          active: !endedOn || endedOn > today,
        })
        .eq("id", medicationId)
        .eq("household_id", household.id)
        .select("*")
        .single();
  
      if (error) throw error;
  
      return NextResponse.json({ medication: data });
    } catch (error) {
      console.error("PATCH medications failed:", error);
      return NextResponse.json(
        { error: "Could not update medication." },
        { status: 500 }
      );
    }
  }
  
  export async function DELETE(request: NextRequest) {
    if (!(await hasHouseholdAccess())) {
      return NextResponse.json(
        { error: "Unauthorised" },
        { status: 401 }
      );
    }
  
    try {
      const body: unknown = await request.json();
  
      if (!body || typeof body !== "object") {
        return NextResponse.json(
          { error: "Invalid request." },
          { status: 400 }
        );
      }
  
      const input = body as { medicationId?: unknown };
      const medicationId = input.medicationId;
  
      if (typeof medicationId !== "string" || !medicationId.trim()) {
        return NextResponse.json(
          { error: "Please provide a medication ID." },
          { status: 400 }
        );
      }
  
      const household = await getHousehold();
  
      const { data: medication, error: medicationError } = await supabaseAdmin
        .from("medications")
        .select("id")
        .eq("id", medicationId)
        .eq("household_id", household.id)
        .maybeSingle();
  
      if (medicationError) throw medicationError;
  
      if (!medication) {
        return NextResponse.json(
          { error: "Medication not found." },
          { status: 404 }
        );
      }
  
      const { error: observationError } = await supabaseAdmin
        .from("medication_observations")
        .delete()
        .eq("medication_id", medicationId);
  
      if (observationError) throw observationError;
  
      const { error: deleteError } = await supabaseAdmin
        .from("medications")
        .delete()
        .eq("id", medicationId)
        .eq("household_id", household.id);
  
      if (deleteError) throw deleteError;
  
      return NextResponse.json({ success: true });
    } catch (error) {
      console.error("DELETE medications failed:", error);
      return NextResponse.json(
        { error: "Could not delete medication." },
        { status: 500 }
      );
    }
  }
  
  