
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
      .from("vet_appointments")
      .select("*")
      .eq("household_id", household.id)
      .order("appointment_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json({ appointments: data ?? [] });
  } catch (error) {
    console.error("GET appointments failed:", error);
    return NextResponse.json(
      { error: "Could not load appointments." },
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
      clinic?: unknown;
      appointmentAt?: unknown;
      reason?: unknown;
      createdBy?: unknown;
    };

    const clinic = typeof input.clinic === "string" ? input.clinic.trim() : "";
    const appointmentAt = typeof input.appointmentAt === "string"
      ? input.appointmentAt
      : "";
    const reason = typeof input.reason === "string"
      ? input.reason.trim()
      : "";
    const createdBy = input.createdBy;

    if (
      !clinic ||
      clinic.length > 150 ||
      !appointmentAt ||
      Number.isNaN(Date.parse(appointmentAt)) ||
      !reason ||
      reason.length > 2000
    ) {
      return NextResponse.json(
        { error: "Please provide a valid clinic, date and reason." },
        { status: 400 }
      );
    }

    if (createdBy !== "Joyee" && createdBy !== "Wae Vern") {
      return NextResponse.json(
        { error: "Invalid owner." },
        { status: 400 }
      );
    }

    const household = await getHousehold();

    const { data, error } = await supabaseAdmin
      .from("vet_appointments")
      .insert({
        household_id: household.id,
        clinic,
        appointment_at: appointmentAt,
        reason,
        created_by: createdBy,
      })
      .select("*")
      .single();

    if (error) throw error;

    return NextResponse.json({ appointment: data }, { status: 201 });
  } catch (error) {
    console.error("POST appointments failed:", error);
    return NextResponse.json(
      { error: "Could not create appointment." },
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
        return NextResponse.json(
          { error: "Invalid request." },
          { status: 400 }
        );
      }
  
      const input = body as {
        appointmentId?: unknown;
        outcome?: unknown;
        followUp?: unknown;
      };
  
      const appointmentId = input.appointmentId;
      const outcome = typeof input.outcome === "string"
        ? input.outcome.trim()
        : "";
      const followUp = typeof input.followUp === "string"
        ? input.followUp.trim()
        : "";
  
      if (
        typeof appointmentId !== "string" ||
        !appointmentId ||
        outcome.length > 5000 ||
        followUp.length > 5000
      ) {
        return NextResponse.json(
          { error: "Please provide valid appointment details." },
          { status: 400 }
        );
      }
  
      const household = await getHousehold();
  
      const { data, error } = await supabaseAdmin
        .from("vet_appointments")
        .update({
          outcome: outcome || null,
          follow_up: followUp || null,
        })
        .eq("id", appointmentId)
        .eq("household_id", household.id)
        .select("*")
        .maybeSingle();
  
      if (error) throw error;
  
      if (!data) {
        return NextResponse.json(
          { error: "Appointment not found." },
          { status: 404 }
        );
      }
  
      return NextResponse.json({ appointment: data });
    } catch (error) {
      console.error("PATCH appointments failed:", error);
      return NextResponse.json(
        { error: "Could not update appointment." },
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
  
      const input = body as { appointmentId?: unknown };
      const appointmentId = input.appointmentId;
  
      if (typeof appointmentId !== "string" || !appointmentId.trim()) {
        return NextResponse.json(
          { error: "Please provide an appointment ID." },
          { status: 400 }
        );
      }
  
      const household = await getHousehold();
  
      const { data, error } = await supabaseAdmin
        .from("vet_appointments")
        .delete()
        .eq("id", appointmentId)
        .eq("household_id", household.id)
        .select("id")
        .maybeSingle();
  
      if (error) throw error;
  
      if (!data) {
        return NextResponse.json(
          { error: "Appointment not found." },
          { status: 404 }
        );
      }
  
      return NextResponse.json({ success: true });
    } catch (error) {
      console.error("DELETE appointments failed:", error);
      return NextResponse.json(
        { error: "Could not delete appointment." },
        { status: 500 }
      );
    }
  }