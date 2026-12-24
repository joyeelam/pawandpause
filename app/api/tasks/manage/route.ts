
import { NextRequest, NextResponse } from "next/server";
import { hasHouseholdAccess } from "@/lib/household-auth";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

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
      title?: unknown;
      description?: unknown;
      category?: unknown;
      recurrence?: unknown;
      phaseId?: unknown;
    };

    const title = typeof input.title === "string" ? input.title.trim() : "";
    const description = typeof input.description === "string"
      ? input.description.trim()
      : null;
    const category = typeof input.category === "string"
      ? input.category.trim()
      : "";
    const recurrence = input.recurrence;
    const phaseId = input.phaseId === "" ? null : input.phaseId;

    if (!title || title.length > 150 || !category || category.length > 60) {
      return NextResponse.json(
        { error: "Please provide a valid task title and category." },
        { status: 400 }
      );
    }

    if (!["once", "daily", "weekly"].includes(String(recurrence))) {
      return NextResponse.json(
        { error: "Invalid recurrence." },
        { status: 400 }
      );
    }

    if (phaseId !== null && typeof phaseId !== "string") {
      return NextResponse.json(
        { error: "Invalid programme phase." },
        { status: 400 }
      );
    }

    const { data: household, error: householdError } = await supabaseAdmin
      .from("household")
      .select("id")
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (householdError) throw householdError;
    if (!household) throw new Error("Household not found.");

    if (phaseId) {
      const { data: phase, error: phaseError } = await supabaseAdmin
        .from("programme_phases")
        .select("id")
        .eq("id", phaseId)
        .eq("household_id", household.id)
        .maybeSingle();

      if (phaseError) throw phaseError;
      if (!phase) {
        return NextResponse.json(
          { error: "Programme phase not found." },
          { status: 400 }
        );
      }
    }

    const { data, error } = await supabaseAdmin
      .from("tasks")
      .insert({
        household_id: household.id,
        phase_id: phaseId,
        title,
        description,
        category,
        recurrence,
        status: "active",
      })
      .select("id,title,description,category,recurrence,status,phase_id,created_at")
      .single();

    if (error) throw error;

    return NextResponse.json({ task: data }, { status: 201 });
  } catch (error) {
    console.error("POST /api/tasks/manage failed:", error);
    return NextResponse.json(
      { error: "Could not create task." },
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
  
      const input = body as { taskId?: unknown };
      const taskId = input.taskId;
  
      if (typeof taskId !== "string" || !taskId.trim()) {
        return NextResponse.json(
          { error: "Please provide a task ID." },
          { status: 400 }
        );
      }
  
      const { data: household, error: householdError } = await supabaseAdmin
        .from("household")
        .select("id")
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();
  
      if (householdError) throw householdError;
      if (!household) throw new Error("Household not found.");
  
      const { data: task, error: taskError } = await supabaseAdmin
        .from("tasks")
        .select("id")
        .eq("id", taskId)
        .eq("household_id", household.id)
        .maybeSingle();
  
      if (taskError) throw taskError;
  
      if (!task) {
        return NextResponse.json(
          { error: "Task not found." },
          { status: 404 }
        );
      }
  
      const { error: completionError } = await supabaseAdmin
        .from("task_completions")
        .delete()
        .eq("task_id", taskId);
  
      if (completionError) throw completionError;
  
      const { error: deleteError } = await supabaseAdmin
        .from("tasks")
        .delete()
        .eq("id", taskId)
        .eq("household_id", household.id);
  
      if (deleteError) throw deleteError;
  
      return NextResponse.json({ success: true });
    } catch (error) {
      console.error("DELETE /api/tasks/manage failed:", error);
      return NextResponse.json(
        { error: "Could not delete task." },
        { status: 500 }
      );
    }
  }