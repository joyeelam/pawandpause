
import { NextResponse } from "next/server";
import { hasHouseholdAccess } from "@/lib/household-auth";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

export async function GET() {
  if (!(await hasHouseholdAccess())) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  try {
    const { data: household, error: householdError } = await supabaseAdmin
      .from("household")
      .select("id")
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (householdError) throw householdError;
    if (!household) throw new Error("Household not found.");

    const { data: tasks, error: tasksError } = await supabaseAdmin
      .from("tasks")
      .select("id")
      .eq("household_id", household.id);

    if (tasksError) throw tasksError;

    const taskIds = (tasks ?? []).map(task => task.id);

    if (taskIds.length === 0) {
      return NextResponse.json({ history: [] });
    }

    const { data, error } = await supabaseAdmin
      .from("task_completions")
      .select("id,task_id,completed_by,completed_at,notes")
      .in("task_id", taskIds)
      .order("completed_at", { ascending: false })
      .limit(100);

    if (error) throw error;

    const history = (data ?? []).map(completion => ({
      ...completion,
      task_title: tasks?.find(task => task.id === completion.task_id)?.id
        ? undefined
        : undefined,
    }));

    const { data: taskDetails, error: detailsError } = await supabaseAdmin
      .from("tasks")
      .select("id,title")
      .eq("household_id", household.id);

    if (detailsError) throw detailsError;

    const enrichedHistory = history.map(completion => ({
      ...completion,
      task_title: taskDetails?.find(task => task.id === completion.task_id)?.title ?? "Task",
    }));

    return NextResponse.json({ history: enrichedHistory });
  } catch (error) {
    console.error("GET /api/tasks/history failed:", error);
    return NextResponse.json(
      { error: "Could not load task history." },
      { status: 500 }
    );
  }
}
