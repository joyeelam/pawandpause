
import { NextRequest, NextResponse } from "next/server";
import { hasHouseholdAccess } from "@/lib/household-auth";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

const TIME_ZONE = "Asia/Kuala_Lumpur";

type Recurrence = "once" | "daily" | "weekly";

async function getHouseholdId() {
  const { data, error } = await supabaseAdmin
    .from("household")
    .select("id")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error("No household has been created yet.");
  return data.id as string;
}

function getMalaysiaDateParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const get = (type: string) =>
    Number(parts.find(part => part.type === type)?.value);

  return { year: get("year"), month: get("month"), day: get("day") };
}

function getPeriod(recurrence: Recurrence) {
  if (recurrence === "once") return null;

  const { year, month, day } = getMalaysiaDateParts();

  let startDay = day;

  if (recurrence === "weekly") {
    const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
    const daysSinceMonday = (weekday + 6) % 7;
    startDay = day - daysSinceMonday;
  }

  const start = Date.UTC(year, month - 1, startDay) - 8 * 60 * 60 * 1000;
  const end = recurrence === "daily"
    ? start + 24 * 60 * 60 * 1000
    : start + 7 * 24 * 60 * 60 * 1000;

  return {
    start: new Date(start).toISOString(),
    end: new Date(end).toISOString(),
  };
}

async function getTask(taskId: string, householdId: string) {
  const { data, error } = await supabaseAdmin
    .from("tasks")
    .select("id,recurrence")
    .eq("id", taskId)
    .eq("household_id", householdId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function GET() {
  if (!(await hasHouseholdAccess())) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  try {
    const householdId = await getHouseholdId();

    const { data: tasks, error: taskError } = await supabaseAdmin
      .from("tasks")
      .select("id,title,description,category,status,recurrence,created_at")
      .eq("household_id", householdId)
      .eq("status", "active")
      .order("created_at", { ascending: true });

    if (taskError) throw taskError;

    const taskIds = (tasks ?? []).map(task => task.id);

    if (taskIds.length === 0) {
      return NextResponse.json({ tasks: [] });
    }

    const { data: completions, error: completionError } = await supabaseAdmin
      .from("task_completions")
      .select("id,task_id,completed_by,completed_at,notes")
      .in("task_id", taskIds)
      .order("completed_at", { ascending: true });

    if (completionError) throw completionError;

    const result = (tasks ?? []).map(task => {
      const recurrence = (task.recurrence ?? "once") as Recurrence;
      const period = getPeriod(recurrence);

      const taskCompletions = (completions ?? []).filter(completion => {
        if (completion.task_id !== task.id) return false;
        if (!period) return true;

        const time = new Date(completion.completed_at).getTime();
        return time >= new Date(period.start).getTime()
          && time < new Date(period.end).getTime();
      });

      return {
        ...task,
        task_completions: taskCompletions,
      };
    });

    return NextResponse.json({ tasks: result });
  } catch (error) {
    console.error("GET /api/tasks failed:", error);
    return NextResponse.json(
      { error: "Could not load tasks. Check the server terminal." },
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
      taskId?: unknown;
      completedBy?: unknown;
      notes?: unknown;
    };

    const taskId = typeof input.taskId === "string" ? input.taskId : "";
    const completedBy = input.completedBy;
    const notes = typeof input.notes === "string"
      ? input.notes.slice(0, 2000)
      : null;

    if (!taskId || !["Joyee", "Wae Vern"].includes(String(completedBy))) {
      return NextResponse.json(
        { error: "Invalid task completion." },
        { status: 400 }
      );
    }

    const householdId = await getHouseholdId();
    const task = await getTask(taskId, householdId);

    if (!task) {
      return NextResponse.json({ error: "Task not found." }, { status: 404 });
    }

    const recurrence = (task.recurrence ?? "once") as Recurrence;
    const period = getPeriod(recurrence);

    let existingQuery = supabaseAdmin
      .from("task_completions")
      .select("id,task_id,completed_by,completed_at,notes")
      .eq("task_id", taskId);

    if (period) {
      existingQuery = existingQuery
        .gte("completed_at", period.start)
        .lt("completed_at", period.end);
    }

    const { data: existing, error: existingError } = await existingQuery
      .order("completed_at", { ascending: false })
      .limit(1);

    if (existingError) throw existingError;

    if (existing && existing.length > 0) {
      return NextResponse.json({ completion: existing[0] });
    }

    const { data, error } = await supabaseAdmin
      .from("task_completions")
      .insert({
        task_id: taskId,
        completed_by: completedBy,
        notes,
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ completion: data }, { status: 201 });
  } catch (error) {
    console.error("POST /api/tasks failed:", error);
    return NextResponse.json(
      { error: "Could not save task completion." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  if (!(await hasHouseholdAccess())) {
    return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  }

  try {
    const body: unknown = await request.json();

    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    const input = body as { taskId?: unknown };
    const taskId = typeof input.taskId === "string" ? input.taskId : "";

    if (!taskId) {
      return NextResponse.json({ error: "Invalid task ID." }, { status: 400 });
    }

    const householdId = await getHouseholdId();
    const task = await getTask(taskId, householdId);

    if (!task) {
      return NextResponse.json({ error: "Task not found." }, { status: 404 });
    }

    const recurrence = (task.recurrence ?? "once") as Recurrence;
    const period = getPeriod(recurrence);

    let deleteQuery = supabaseAdmin
      .from("task_completions")
      .delete()
      .eq("task_id", taskId);

    if (period) {
      deleteQuery = deleteQuery
        .gte("completed_at", period.start)
        .lt("completed_at", period.end);
    }

    const { error } = await deleteQuery;

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/tasks failed:", error);
    return NextResponse.json(
      { error: "Could not undo task completion." },
      { status: 500 }
    );
  }
}
