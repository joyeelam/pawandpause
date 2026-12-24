
"use client";

import { useEffect, useState } from "react";
import {
  Activity, CalendarDays, Check, ChevronRight, ClipboardList, Heart,
  Home, Leaf, PawPrint, Plus, ShieldCheck, Sparkles, Stethoscope,
} from "lucide-react";

const tabs = [
  { name: "Home", icon: Home },
  { name: "Plan", icon: CalendarDays },
  { name: "Tasks", icon: ClipboardList },
  { name: "Care", icon: Heart },
];

type Completion = {
  id: string;
  completed_by: string;
  completed_at: string;
  notes: string | null;
};

type Task = {
  id: string;
  title: string;
  description: string | null;
  category: string;
  status: string;
  recurrence: "once" | "daily" | "weekly";
  phase_id?: string | null;
  task_completions: Completion[];
};

type Phase = {
  id: string;
  phase_number: number;
  title: string;
  description: string;
  status: string;
  starts_on: string | null;
  ends_on: string | null;
};

type Appointment = {
  id: string;
  clinic: string;
  appointment_at: string;
  reason: string;
  outcome: string | null;
  follow_up: string | null;
  created_by: string;
  created_at: string;
};

type Medication = {
  id: string;
  name: string;
  instructions: string | null;
  prescribed_by: string | null;
  active: boolean;
  started_on: string;
  ended_on: string | null;
  created_at: string;
};

type MedicationObservation = {
  id: string;
  medication_id: string;
  observed_at: string;
  observation: string;
  recorded_by: string;
};

const phaseStatuses = [
  { value: "not_started", label: "Not started" },
  { value: "active", label: "Active" },
  { value: "mastered", label: "Mastered" },
  { value: "needs_repetition", label: "Needs repetition" },
  { value: "regressed", label: "Regressed" },
  { value: "paused", label: "Paused" },
];

const statusStyles: Record<string, string> = {
  not_started: "bg-[#eeece4] text-[#77796f]",
  active: "bg-[#e5ebe1] text-[#536454]",
  mastered: "bg-[#35433b] text-white",
  needs_repetition: "bg-[#f0e9dc] text-[#816c49]",
  regressed: "bg-[#f2e3dd] text-[#925b4b]",
  paused: "bg-[#e9e7e3] text-[#77736b]",
};

export default function HomePage() {
  const [active, setActive] = useState("Home");
  const [owner, setOwner] = useState("Joyee");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [phases, setPhases] = useState<Phase[]>([]);
  const [loading, setLoading] = useState(true);
  const [phasesLoading, setPhasesLoading] = useState(true);
  const [savingTaskId, setSavingTaskId] = useState<string | null>(null);
  const [savingPhaseId, setSavingPhaseId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [phaseError, setPhaseError] = useState("");
  const [taskView, setTaskView] = useState("daily");
  const [history, setHistory] = useState<any[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDescription, setNewTaskDescription] = useState("");
  const [newTaskCategory, setNewTaskCategory] = useState("Settling");
  const [newTaskRecurrence, setNewTaskRecurrence] = useState("daily");
  const [newTaskPhase, setNewTaskPhase] = useState("");
  const [creatingTask, setCreatingTask] = useState(false);
  const [createTaskError, setCreateTaskError] = useState("");
  const [createTaskSuccess, setCreateTaskSuccess] = useState("");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState(false);
  const [appointmentError, setAppointmentError] = useState("");

  const [showAppointmentForm, setShowAppointmentForm] = useState(false);
  const [newClinic, setNewClinic] = useState("");
  const [newAppointmentDate, setNewAppointmentDate] = useState("");
  const [newAppointmentReason, setNewAppointmentReason] = useState("");
  const [savingAppointment, setSavingAppointment] = useState(false);
  const [appointmentSuccess, setAppointmentSuccess] = useState("");
  const [editingAppointmentId, setEditingAppointmentId] = useState<string | null>(null);
  const [editOutcome, setEditOutcome] = useState("");
  const [editFollowUp, setEditFollowUp] = useState("");
  const [savingAppointmentNotes, setSavingAppointmentNotes] = useState(false);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [medicationsLoading, setMedicationsLoading] = useState(false);
  const [medicationError, setMedicationError] = useState("");
  const [showMedicationForm, setShowMedicationForm] = useState(false);

  const [newMedicationName, setNewMedicationName] = useState("");
  const [newMedicationInstructions, setNewMedicationInstructions] = useState("");
  const [newMedicationVet, setNewMedicationVet] = useState("");
  const [newMedicationStart, setNewMedicationStart] = useState("");
  const [newMedicationEnd, setNewMedicationEnd] = useState("");
  const [savingMedication, setSavingMedication] = useState(false);
  const [stoppingMedicationId, setStoppingMedicationId] = useState<string | null>(null);
  const [editingMedicationId, setEditingMedicationId] = useState<string | null>(null);
  const [savingMedicationEdit, setSavingMedicationEdit] = useState(false);
  const [editMedicationName, setEditMedicationName] = useState("");
  const [editMedicationInstructions, setEditMedicationInstructions] = useState("");
  const [editMedicationVet, setEditMedicationVet] = useState("");
  const [editMedicationStart, setEditMedicationStart] = useState("");
  const [editMedicationEnd, setEditMedicationEnd] = useState("");
  const [medicationSuccess, setMedicationSuccess] = useState("");
  const [observationsByMedication, setObservationsByMedication] = useState<
  Record<string, MedicationObservation[]>
  >({});
  const [expandedMedicationId, setExpandedMedicationId] = useState<string | null>(null);
  const [observationDraft, setObservationDraft] = useState("");
  const [loadingObservations, setLoadingObservations] = useState(false);
  const [savingObservation, setSavingObservation] = useState(false);
  const [observationError, setObservationError] = useState("");

  async function loadTasks() {
    try {
      setError("");
      const response = await fetch("/api/tasks");
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not load tasks.");
      setTasks(result.tasks ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load tasks.");
    } finally {
      setLoading(false);
    }
  }

  async function loadPhases() {
    try {
      setPhaseError("");
      const response = await fetch("/api/phases");
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not load phases.");
      setPhases(result.phases ?? []);
    } catch (err) {
      setPhaseError(err instanceof Error ? err.message : "Could not load phases.");
    } finally {
      setPhasesLoading(false);
    }
  }

  async function loadAppointments() {
    setAppointmentsLoading(true);
    setAppointmentError("");

    try {
      const response = await fetch("/api/care/appointments");
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not load appointments.");
      }

      setAppointments(result.appointments ?? []);
    } catch (err) {
      setAppointmentError(
        err instanceof Error ? err.message : "Could not load appointments."
      );
    } finally {
      setAppointmentsLoading(false);
    }
  }

  async function createAppointment() {
    if (
      !newClinic.trim() ||
      !newAppointmentDate ||
      !newAppointmentReason.trim() ||
      savingAppointment
    ) {
      return;
    }

    setSavingAppointment(true);
    setAppointmentError("");
    setAppointmentSuccess("");

    try {
      const response = await fetch("/api/care/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clinic: newClinic.trim(),
          appointmentAt: new Date(newAppointmentDate).toISOString(),
          reason: newAppointmentReason.trim(),
          createdBy: owner,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not save appointment.");
      }

      setNewClinic("");
      setNewAppointmentDate("");
      setNewAppointmentReason("");
      setShowAppointmentForm(false);
      setAppointmentSuccess("Appointment added successfully.");

      await loadAppointments();
    } catch (err) {
      setAppointmentError(
        err instanceof Error ? err.message : "Could not save appointment."
      );
    } finally {
      setSavingAppointment(false);
    }
  }


async function saveAppointmentNotes(appointmentId: string) {
  if (savingAppointmentNotes) return;

  setSavingAppointmentNotes(true);
  setAppointmentError("");
  setAppointmentSuccess("");

  try {
    const response = await fetch("/api/care/appointments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        appointmentId,
        outcome: editOutcome,
        followUp: editFollowUp,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Could not save notes.");
    }

    setAppointments(current =>
      current.map(item =>
        item.id === appointmentId ? result.appointment : item
      )
    );

    setEditingAppointmentId(null);
    setEditOutcome("");
    setEditFollowUp("");
    setAppointmentSuccess("Consultation notes saved.");
  } catch (err) {
    setAppointmentError(
      err instanceof Error ? err.message : "Could not save notes."
    );
  } finally {
    setSavingAppointmentNotes(false);
  }
}


async function loadMedications() {
  setMedicationsLoading(true);
  setMedicationError("");

  try {
    const response = await fetch("/api/care/medications");
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Could not load medications.");
    }

    setMedications(result.medications ?? []);
  } catch (err) {
    setMedicationError(
      err instanceof Error ? err.message : "Could not load medications."
    );
  } finally {
    setMedicationsLoading(false);
  }
}


async function createMedication() {
  if (
    !newMedicationName.trim() ||
    !newMedicationStart ||
    savingMedication
  ) {
    return;
  }

  setSavingMedication(true);
  setMedicationError("");
  setMedicationSuccess("");

  try {
    const response = await fetch("/api/care/medications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newMedicationName.trim(),
        instructions: newMedicationInstructions.trim(),
        prescribedBy: newMedicationVet.trim(),
        startedOn: newMedicationStart,
        endedOn: newMedicationEnd || null,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Could not save medication.");
    }

    setNewMedicationName("");
    setNewMedicationInstructions("");
    setNewMedicationVet("");
    setNewMedicationStart("");
    setNewMedicationEnd("");
    setShowMedicationForm(false);
    setMedicationSuccess("Medication added successfully.");

    await loadMedications();
  } catch (err) {
    setMedicationError(
      err instanceof Error ? err.message : "Could not save medication."
    );
  } finally {
    setSavingMedication(false);
  }
}


async function loadMedicationObservations(medicationId: string) {
  setLoadingObservations(true);
  setObservationError("");

  try {
    const response = await fetch(
      `/api/care/medication-observations?medicationId=${encodeURIComponent(medicationId)}`
    );
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Could not load observations.");
    }

    setObservationsByMedication(current => ({
      ...current,
      [medicationId]: result.observations ?? [],
    }));
  } catch (err) {
    setObservationError(
      err instanceof Error ? err.message : "Could not load observations."
    );
  } finally {
    setLoadingObservations(false);
  }
}

async function toggleMedicationObservations(medicationId: string) {
  setObservationError("");
  setObservationDraft("");

  if (expandedMedicationId === medicationId) {
    setExpandedMedicationId(null);
    return;
  }

  setExpandedMedicationId(medicationId);
  await loadMedicationObservations(medicationId);
}

async function createMedicationObservation(medicationId: string) {
  if (!observationDraft.trim() || savingObservation) return;

  setSavingObservation(true);
  setObservationError("");

  try {
    const response = await fetch("/api/care/medication-observations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        medicationId,
        observation: observationDraft.trim(),
        recordedBy: owner,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Could not save observation.");
    }

    setObservationDraft("");
    await loadMedicationObservations(medicationId);
  } catch (err) {
    setObservationError(
      err instanceof Error ? err.message : "Could not save observation."
    );
  } finally {
    setSavingObservation(false);
  }
}


async function stopMedication(medicationId: string) {
  const confirmed = window.confirm(
    "Mark this medication as stopped? Its history and observations will be kept."
  );

  if (!confirmed || stoppingMedicationId) return;

  setStoppingMedicationId(medicationId);
  setMedicationError("");
  setMedicationSuccess("");

  try {
    const endedOn = new Date().toLocaleDateString("en-CA", {
      timeZone: "Asia/Kuala_Lumpur",
    });

    const response = await fetch("/api/care/medications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        medicationId,
        action: "stop",
        endedOn,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Could not stop medication.");
    }

    setMedicationSuccess("Medication marked as stopped.");
    await loadMedications();
  } catch (err) {
    setMedicationError(
      err instanceof Error ? err.message : "Could not stop medication."
    );
  } finally {
    setStoppingMedicationId(null);
  }
}


function startEditingMedication(medication: Medication) {
  setEditingMedicationId(medication.id);
  setEditMedicationName(medication.name);
  setEditMedicationInstructions(medication.instructions ?? "");
  setEditMedicationVet(medication.prescribed_by ?? "");
  setEditMedicationStart(medication.started_on);
  setEditMedicationEnd(medication.ended_on ?? "");
  setMedicationError("");
  setMedicationSuccess("");
}

async function saveMedicationEdit(medicationId: string) {
  if (!editMedicationName.trim() || !editMedicationStart || savingMedicationEdit) {
    return;
  }

  setSavingMedicationEdit(true);
  setMedicationError("");
  setMedicationSuccess("");

  try {
    const response = await fetch("/api/care/medications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        medicationId,
        action: "edit",
        name: editMedicationName,
        instructions: editMedicationInstructions,
        prescribedBy: editMedicationVet,
        startedOn: editMedicationStart,
        endedOn: editMedicationEnd || null,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Could not save medication changes.");
    }

    setEditingMedicationId(null);
    setMedicationSuccess("Medication details updated.");
    await loadMedications();
  } catch (err) {
    setMedicationError(
      err instanceof Error ? err.message : "Could not save medication changes."
    );
  } finally {
    setSavingMedicationEdit(false);
  }
}


  async function loadHistory() {
  setHistoryLoading(true);
  setHistoryError("");

  try {
    const response = await fetch("/api/tasks/history");
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Could not load history.");
    }

    setHistory(result.history ?? []);
  } catch (err) {
    setHistoryError(
      err instanceof Error ? err.message : "Could not load history."
    );
  } finally {
    setHistoryLoading(false);
  }
}

async function createTask() {
  if (!newTaskTitle.trim() || !newTaskCategory.trim() || creatingTask) {
    return;
  }

  setCreatingTask(true);
  setCreateTaskError("");
  setCreateTaskSuccess("");

  try {
    const response = await fetch("/api/tasks/manage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newTaskTitle.trim(),
        description: newTaskDescription.trim(),
        category: newTaskCategory,
        recurrence: newTaskRecurrence,
        phaseId: newTaskPhase,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Could not create task.");
    }

    setNewTaskTitle("");
    setNewTaskDescription("");
    setNewTaskCategory("Settling");
    setNewTaskRecurrence("daily");
    setNewTaskPhase("");
    setCreateTaskSuccess("Task added successfully.");

    await loadTasks();
  } catch (err) {
    setCreateTaskError(
      err instanceof Error ? err.message : "Could not create task."
    );
  } finally {
    setCreatingTask(false);
  }
}

  useEffect(() => {
    loadTasks();
    loadPhases();
  }, []);

  useEffect(() => {
    if (active === "Tasks" && taskView === "history") {
      loadHistory();
    }
  }, [active, taskView]);

  useEffect(() => {
    if (active === "Care") {
      loadAppointments();
      loadMedications();
    }
  }, [active]);

  async function completeTask(taskId: string) {
    if (savingTaskId) return;
    const task = tasks.find(item => item.id === taskId);
    if (!task) return;

    const isCompleted = (task.task_completions ?? []).length > 0;
    setSavingTaskId(taskId);
    setError("");

    try {
      const response = await fetch("/api/tasks", {
        method: isCompleted ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isCompleted ? { taskId } : { taskId, completedBy: owner }
        ),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not update task.");

      setTasks(current => current.map(item =>
        item.id === taskId
          ? {
              ...item,
              task_completions: isCompleted ? [] : [
                ...(item.task_completions ?? []),
                result.completion,
              ],
            }
          : item
      ));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update task.");
    } finally {
      setSavingTaskId(null);
    }
  }

  async function updatePhase(phaseId: string, status: string) {
    if (savingPhaseId) return;
    setSavingPhaseId(phaseId);
    setPhaseError("");

    try {
      const response = await fetch("/api/phases", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phaseId, status }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not update phase.");

      setPhases(current => current.map(phase =>
        phase.id === phaseId ? result.phase : phase
      ));
    } catch (err) {
      setPhaseError(err instanceof Error ? err.message : "Could not update phase.");
    } finally {
      setSavingPhaseId(null);
    }
  }

  const completedCount = tasks.filter(
    task => (task.task_completions ?? []).length > 0
  ).length;

  const progress = tasks.length
    ? Math.round((completedCount / tasks.length) * 100)
    : 0;

  return (
    <main className="min-h-screen pb-28">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#35433b] text-[#f7f5ef]">
            <PawPrint size={20} />
          </div>
          <div>
            <p className="text-[15px] font-semibold tracking-tight text-[#35433b]">paw & pause</p>
            <p className="text-[10px] tracking-[.18em] text-[#8b887d] uppercase">small steps, a happier life</p>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-[#d9d5c9] bg-[#f7f5ef] p-1">
          {["Joyee", "Wae Vern"].map(person => (
            <button key={person} onClick={() => setOwner(person)}
              className={`rounded-full px-3 py-1.5 text-xs transition ${
                owner === person ? "bg-[#35433b] text-white" : "text-[#77796f]"
              }`}>
              {person}
            </button>
          ))}
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 pt-5 sm:px-8">

        {active === "Home" && (
          <>
            <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
              <div className="overflow-hidden rounded-[28px] bg-[#35433b] p-7 text-[#f7f5ef] sm:p-9">
                <div className="flex items-center gap-2 text-xs tracking-wide text-[#cbd2c7]">
                  <Leaf size={14} /> YOUR REHABILITATION JOURNEY
                </div>
                <h1 className="mt-5 max-w-lg text-3xl font-medium leading-tight tracking-tight sm:text-4xl">
                  A little more calm.<br />A little more confidence.
                </h1>
                <p className="mt-4 max-w-md text-sm leading-6 text-[#d3d8d0]">
                  There is no rush. We are building the foundations for a happier,
                  more independent everyday life.
                </p>
                <div className="mt-8 flex items-end justify-between border-t border-white/15 pt-5">
                  <div>
                    <p className="text-xs text-[#cbd2c7]">CURRENT FOCUS</p>
                    <p className="mt-1 text-lg">
                      {phases.find(p => p.status === "active")?.title ?? "Your journey"}
                    </p>
                  </div>
                  <div className="rounded-full bg-white/10 px-3 py-2 text-xs text-[#e3e7df]">
                    Paw & Pause
                  </div>
                </div>
              </div>

              <div className="rounded-[28px] border border-[#dedace] bg-[#f7f5ef] p-7 sm:p-8">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium tracking-[.14em] text-[#858276] uppercase">
                    Today’s rhythm
                  </p>
                  <span className="rounded-full bg-[#e8ece4] px-2.5 py-1 text-[10px] text-[#536454]">
                    Gentle pace
                  </span>
                </div>
                <p className="mt-5 text-2xl font-medium tracking-tight">One day at a time.</p>
                <p className="mt-2 text-sm leading-6 text-[#77796f]">
                  Small, comfortable repetitions matter more than ticking every box.
                </p>
                <div className="mt-7 h-2 overflow-hidden rounded-full bg-[#e7e3d9]">
                  <div className="h-full rounded-full bg-[#8c9989]" style={{ width: `${progress}%` }} />
                </div>
                <div className="mt-2 flex justify-between text-xs text-[#858276]">
                  <span>{completedCount} of {tasks.length} gentle steps</span>
                  <span>{progress}%</span>
                </div>
              </div>
            </div>

            <div className="mt-9 flex items-end justify-between">
              <div>
                <p className="text-xs tracking-[.16em] text-[#898579] uppercase">Your daily reference</p>
                <h2 className="mt-1 text-2xl font-medium tracking-tight text-[#35433b]">
                  Today’s training plan
                </h2>
              </div>
            </div>

            {error && <p className="mt-4 text-sm text-[#925b4b]">{error}</p>}

            <div className="mt-4 grid gap-3">
              {loading ? (
                <p className="rounded-2xl border border-[#dedace] bg-[#f7f5ef] p-6 text-sm text-[#858276]">
                  Loading your shared tasks…
                </p>
              ) : tasks.map(task => {
                const completions = task.task_completions ?? [];
                const completed = completions.length > 0;
                const latest = completions[completions.length - 1];

                return (
                  <button key={task.id} onClick={() => completeTask(task.id)}
                    disabled={savingTaskId !== null}
                    className="flex w-full items-center gap-4 rounded-2xl border border-[#dedace] bg-[#f7f5ef] p-4 text-left transition hover:border-[#b8c0b2] disabled:opacity-70">
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      completed ? "bg-[#35433b] text-white" : "bg-[#e9e7de] text-[#8c9989]"
                    }`}>
                      {completed ? <Check size={17} /> : <Sparkles size={16} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`block text-sm font-medium ${
                        completed ? "text-[#858276] line-through" : "text-[#35433b]"
                      }`}>{task.title}</span>
                      <span className="mt-1 block text-xs text-[#858276]">{task.description}</span>
                      {completed && latest && (
                        <span className="mt-2 block text-[11px] text-[#536454]">
                          Completed by {latest.completed_by} · Tap to undo
                        </span>
                      )}
                    </span>
                    <span className="hidden rounded-full bg-[#eeece4] px-3 py-1 text-[10px] text-[#77796f] sm:block">
                      {task.category}
                    </span>
                    <ChevronRight size={16} className="shrink-0 text-[#aaa596]" />
                  </button>
                );
              })}
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#dedace] bg-[#f7f5ef] p-5">
                <Activity size={18} className="text-[#8c9989]" />
                <p className="mt-3 text-sm font-medium text-[#35433b]">Notice, don’t judge</p>
                <p className="mt-1 text-xs leading-5 text-[#858276]">A log is information, not a score.</p>
              </div>
              <div className="rounded-2xl border border-[#dedace] bg-[#f7f5ef] p-5">
                <ShieldCheck size={18} className="text-[#8c9989]" />
                <p className="mt-3 text-sm font-medium text-[#35433b]">Stay below threshold</p>
                <p className="mt-1 text-xs leading-5 text-[#858276]">If distress appears, make the next step easier.</p>
              </div>
              <div className="rounded-2xl border border-[#dedace] bg-[#f7f5ef] p-5">
                <Stethoscope size={18} className="text-[#8c9989]" />
                <p className="mt-3 text-sm font-medium text-[#35433b]">Care comes first</p>
                <p className="mt-1 text-xs leading-5 text-[#858276]">Training complements veterinary support.</p>
              </div>
            </div>
          </>
        )}

        {active === "Plan" && (
          <div>
            <p className="text-xs tracking-[.16em] text-[#898579] uppercase">The bigger picture</p>
            <h1 className="mt-1 text-3xl font-medium tracking-tight text-[#35433b]">
              The rehabilitation plan
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#77796f]">
              Six months of thoughtful, gradual progress. Move between phases
              manually, based on how comfortable he is — never just because time has passed.
            </p>

            <div className="mt-5 rounded-2xl border border-[#dedace] bg-[#f7f5ef] p-4">
              <div className="flex items-center gap-2 text-sm font-medium text-[#35433b]">
                <ShieldCheck size={17} className="text-[#8c9989]" />
                Progress at his pace
              </div>
              <p className="mt-2 text-xs leading-5 text-[#77796f]">
                If he shows distress, reduce the difficulty or return to an
                earlier comfortable step. Do not push through panic or wait for
                barking to stop before ending a session.
              </p>
            </div>

            {phaseError && (
              <div className="mt-4 rounded-xl border border-[#d9b9ae] bg-[#f7ebe6] p-4 text-sm text-[#854c3e]">
                {phaseError}
                <button onClick={loadPhases} className="ml-2 underline">Try again</button>
              </div>
            )}

            {phasesLoading ? (
              <div className="mt-5 rounded-2xl border border-[#dedace] bg-[#f7f5ef] p-6 text-sm text-[#858276]">
                Loading your programme…
              </div>
            ) : (
              <div className="mt-5 grid gap-4">
                {phases.map(phase => {
                  const status = phaseStatuses.find(s => s.value === phase.status);
                  const saving = savingPhaseId === phase.id;

                  return (
                    <article key={phase.id} className="rounded-[24px] border border-[#dedace] bg-[#f7f5ef] p-5 sm:p-6">
                      <div className="flex items-start gap-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#e9e7de] text-sm font-medium text-[#536454]">
                          {String(phase.phase_number).padStart(2, "0")}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-lg font-medium text-[#35433b]">{phase.title}</h2>
                            <span className={`rounded-full px-2.5 py-1 text-[10px] ${
                              statusStyles[phase.status] ?? statusStyles.not_started
                            }`}>
                              {status?.label ?? phase.status}
                            </span>
                          </div>
                          <p className="mt-2 text-sm leading-6 text-[#77796f]">
                            {phase.description}
                          </p>

                          <div className="mt-5 flex flex-wrap items-center gap-2">
                            <label htmlFor={`phase-${phase.id}`} className="text-xs text-[#858276]">
                              Update status
                            </label>
                            <select
                              id={`phase-${phase.id}`}
                              value={phase.status}
                              disabled={saving}
                              onChange={e => updatePhase(phase.id, e.target.value)}
                              className="min-w-0 rounded-xl border border-[#d9d5c9] bg-white px-3 py-2 text-xs text-[#35433b] outline-none focus:border-[#8c9989] disabled:opacity-60"
                            >
                              {phaseStatuses.map(option => (
                                <option key={option.value} value={option.value}>
                                  {option.label}
                                </option>
                              ))}
                            </select>
                            {saving && (
                              <span className="text-xs text-[#858276]">Saving…</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            <p className="mt-5 text-xs leading-5 text-[#858276]">
              A phase can be revisited at any time. Mastery is a judgement about
              consistent comfort, not a deadline or a guarantee that distress will never return.
            </p>
          </div>
        )}

        
{active === "Tasks" && (
  <div>
    <p className="text-xs tracking-[.16em] text-[#898579] uppercase">
      The everyday practice
    </p>
    <h1 className="mt-1 text-3xl font-medium tracking-tight text-[#35433b]">
      Tasks & routines
    </h1>
    <p className="mt-3 text-sm leading-6 text-[#77796f]">
      Small, repeatable steps. Go at his pace, not the calendar's.
    </p>

    <div className="mt-6 flex flex-wrap gap-2">
      {[
        { value: "daily", label: "Daily" },
        { value: "weekly", label: "Weekly" },
        { value: "all", label: "All tasks" },
        { value: "history", label: "History" },
        { value: "add", label: "+ Add task" },
      ].map(view => (
        <button
          key={view.value}
          onClick={() => setTaskView(view.value)}
          className={`rounded-full px-4 py-2 text-xs transition ${
            taskView === view.value
              ? "bg-[#35433b] text-white"
              : "border border-[#dedace] bg-[#f7f5ef] text-[#77796f]"
          }`}
        >
          {view.label}
        </button>
      ))}
    </div>

    {taskView === "add" && (
      <div className="mt-5 rounded-2xl border border-[#dedace] bg-[#f7f5ef] p-5">
        <h2 className="text-lg font-medium text-[#35433b]">Create a task</h2>
        <div className="mt-4 grid gap-4">
          <label className="grid gap-1.5 text-xs text-[#77796f]">
            Task title *
            <input
              value={newTaskTitle}
              onChange={e => setNewTaskTitle(e.target.value)}
              maxLength={150}
              placeholder="e.g. Practise calm settling"
              className="rounded-xl border border-[#dedace] bg-white p-3 text-sm text-[#35433b]"
            />
          </label>

          <label className="grid gap-1.5 text-xs text-[#77796f]">
            Description
            <textarea
              value={newTaskDescription}
              onChange={e => setNewTaskDescription(e.target.value)}
              placeholder="What should you practise or observe?"
              className="min-h-20 rounded-xl border border-[#dedace] bg-white p-3 text-sm text-[#35433b]"
            />
          </label>

          <label className="grid gap-1.5 text-xs text-[#77796f]">
            Category
            <select
              value={newTaskCategory}
              onChange={e => setNewTaskCategory(e.target.value)}
              className="rounded-xl border border-[#dedace] bg-white p-3 text-sm text-[#35433b]"
            >
              {["Settling", "Confidence", "Care", "Training", "Other"].map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </label>

          <label className="grid gap-1.5 text-xs text-[#77796f]">
            Repeat
            <select
              value={newTaskRecurrence}
              onChange={e => setNewTaskRecurrence(e.target.value)}
              className="rounded-xl border border-[#dedace] bg-white p-3 text-sm text-[#35433b]"
            >
              <option value="once">Once</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
            </select>
          </label>

          <label className="grid gap-1.5 text-xs text-[#77796f]">
            Programme phase
            <select
              value={newTaskPhase}
              onChange={e => setNewTaskPhase(e.target.value)}
              className="rounded-xl border border-[#dedace] bg-white p-3 text-sm text-[#35433b]"
            >
              <option value="">No phase assigned</option>
              {phases.map(phase => (
                <option key={phase.id} value={phase.id}>
                  Phase {phase.phase_number} · {phase.title}
                </option>
              ))}
            </select>
          </label>

          {createTaskError && (
            <p className="text-sm text-[#925b4b]">{createTaskError}</p>
          )}
          {createTaskSuccess && (
            <p className="text-sm text-[#536454]">{createTaskSuccess}</p>
          )}

          <button
            onClick={createTask}
            disabled={!newTaskTitle.trim() || creatingTask}
            className="rounded-xl bg-[#35433b] py-3 text-sm text-white disabled:opacity-50"
          >
            {creatingTask ? "Adding…" : "Add task"}
          </button>
        </div>
      </div>
    )}

    {["daily", "weekly", "all"].includes(taskView) && (
      <div className="mt-5">
        <p className="mb-3 text-xs text-[#858276]">
          {taskView === "daily"
            ? "Activities to repeat each day"
            : taskView === "weekly"
              ? "Activities to revisit each week"
              : "All active programme activities"}
        </p>

        {loading ? (
          <p className="rounded-2xl border border-[#dedace] bg-[#f7f5ef] p-5 text-sm text-[#858276]">
            Loading tasks…
          </p>
        ) : tasks.filter(task =>
          taskView === "all" || task.recurrence === taskView
        ).length === 0 ? (
          <div className="rounded-2xl border border-[#dedace] bg-[#f7f5ef] p-5 text-sm text-[#858276]">
            No tasks here yet. Add an activity to get started.
          </div>
        ) : (
          <div className="grid gap-3">
            {tasks
              .filter(task => taskView === "all" || task.recurrence === taskView)
              .map(task => {
                const completed = (task.task_completions ?? []).length > 0;
                const latest = task.task_completions?.[task.task_completions.length - 1];
                const phase = phases.find(p => p.id === task.phase_id);

                return (
                  <button
                    key={task.id}
                    onClick={() => completeTask(task.id)}
                    disabled={savingTaskId !== null}
                    className="flex w-full items-center gap-4 rounded-2xl border border-[#dedace] bg-[#f7f5ef] p-4 text-left transition hover:border-[#b8c0b2] disabled:opacity-70"
                  >
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      completed ? "bg-[#35433b] text-white" : "bg-[#e9e7de] text-[#8c9989]"
                    }`}>
                      {completed ? <Check size={17} /> : <Sparkles size={16} />}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className={`block text-sm font-medium ${
                        completed ? "text-[#858276] line-through" : "text-[#35433b]"
                      }`}>
                        {task.title}
                      </span>
                      <span className="mt-1 block text-xs text-[#858276]">
                        {task.description}
                      </span>
                      {phase && (
                        <span className="mt-1 block text-[10px] text-[#8c9989]">
                          Phase {phase.phase_number} · {phase.title}
                        </span>
                      )}
                      {completed && latest && (
                        <span className="mt-2 block text-[11px] text-[#536454]">
                          Completed by {latest.completed_by} · Tap to undo
                        </span>
                      )}
                    </span>

                    <span className="hidden rounded-full bg-[#eeece4] px-3 py-1 text-[10px] text-[#77796f] sm:block">
                      {task.category}
                    </span>
                  </button>
                );
              })}
          </div>
        )}
      </div>
    )}

    {taskView === "history" && (
      <div className="mt-5">
        <h2 className="text-lg font-medium text-[#35433b]">Completion history</h2>
        <p className="mt-1 text-xs text-[#858276]">
          A record of completed activities, without turning progress into a score.
        </p>

        {historyError && (
          <p className="mt-3 text-sm text-[#925b4b]">{historyError}</p>
        )}

        {historyLoading ? (
          <p className="mt-4 text-sm text-[#858276]">Loading history…</p>
        ) : history.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-[#dedace] bg-[#f7f5ef] p-5 text-sm text-[#858276]">
            No completion history yet.
          </p>
        ) : (
          <div className="mt-4 grid gap-3">
            {history.map(item => (
              <div key={item.id} className="rounded-2xl border border-[#dedace] bg-[#f7f5ef] p-4">
                <p className="text-sm font-medium text-[#35433b]">{item.task_title}</p>
                <p className="mt-1 text-xs text-[#858276]">
                  {item.completed_by} · {new Date(item.completed_at).toLocaleString("en-MY", {
                    timeZone: "Asia/Kuala_Lumpur",
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    )}
  </div>
)}


{active === "Care" && (
  <div>
    <p className="text-xs tracking-[.16em] text-[#898579] uppercase">
      Looking after his wellbeing
    </p>
    <h1 className="mt-1 text-3xl font-medium tracking-tight text-[#35433b]">
      Care & health
    </h1>
    <p className="mt-3 max-w-2xl text-sm leading-6 text-[#77796f]">
      Keep veterinary visits and health-related care information in one shared place.
    </p>

    <div className="mt-7 flex items-center justify-between gap-3">
      <div>
        <h2 className="text-xl font-medium text-[#35433b]">
          Vet appointments
        </h2>
        <p className="mt-1 text-xs text-[#858276]">
          Upcoming visits and consultation history
        </p>
      </div>

      <button
        onClick={() => {
          setShowAppointmentForm(!showAppointmentForm);
          setAppointmentError("");
          setAppointmentSuccess("");
        }}
        className="flex shrink-0 items-center gap-2 rounded-full bg-[#35433b] px-4 py-2.5 text-xs text-white"
      >
        <Plus size={14} />
        Add appointment
      </button>
    </div>

    {showAppointmentForm && (
      <div className="mt-5 rounded-2xl border border-[#dedace] bg-[#f7f5ef] p-5">
        <h3 className="text-lg font-medium text-[#35433b]">
          New appointment
        </h3>

        <div className="mt-4 grid gap-4">
          <label className="grid gap-1.5 text-xs text-[#77796f]">
            Clinic name *
            <input
              value={newClinic}
              onChange={e => setNewClinic(e.target.value)}
              maxLength={150}
              placeholder="Veterinary clinic"
              className="rounded-xl border border-[#dedace] bg-white p-3 text-sm text-[#35433b]"
            />
          </label>

          <label className="grid gap-1.5 text-xs text-[#77796f]">
            Date and time *
            <input
              type="datetime-local"
              value={newAppointmentDate}
              onChange={e => setNewAppointmentDate(e.target.value)}
              className="rounded-xl border border-[#dedace] bg-white p-3 text-sm text-[#35433b]"
            />
          </label>

          <label className="grid gap-1.5 text-xs text-[#77796f]">
            Reason for visit *
            <textarea
              value={newAppointmentReason}
              onChange={e => setNewAppointmentReason(e.target.value)}
              maxLength={2000}
              placeholder="e.g. General check-up, discuss separation distress..."
              className="min-h-20 rounded-xl border border-[#dedace] bg-white p-3 text-sm text-[#35433b]"
            />
          </label>

          <p className="text-xs text-[#858276]">
            Recorded by {owner}
          </p>

          {appointmentError && (
            <p className="text-sm text-[#925b4b]">{appointmentError}</p>
          )}

          <div className="flex gap-2">
            <button
              onClick={() => setShowAppointmentForm(false)}
              className="flex-1 rounded-xl border border-[#dedace] py-3 text-sm text-[#77796f]"
            >
              Cancel
            </button>

            <button
              onClick={createAppointment}
              disabled={
                !newClinic.trim() ||
                !newAppointmentDate ||
                !newAppointmentReason.trim() ||
                savingAppointment
              }
              className="flex-1 rounded-xl bg-[#35433b] py-3 text-sm text-white disabled:opacity-50"
            >
              {savingAppointment ? "Saving…" : "Save appointment"}
            </button>
          </div>
        </div>
      </div>
    )}

    {appointmentSuccess && (
      <p className="mt-4 text-sm text-[#536454]">
        {appointmentSuccess}
      </p>
    )}

    {appointmentError && !showAppointmentForm && (
      <p className="mt-4 text-sm text-[#925b4b]">
        {appointmentError}
        <button
          onClick={loadAppointments}
          className="ml-2 underline"
        >
          Try again
        </button>
      </p>
    )}

    <div className="mt-5 grid gap-3">
      {appointmentsLoading ? (
        <div className="rounded-2xl border border-[#dedace] bg-[#f7f5ef] p-5 text-sm text-[#858276]">
          Loading appointments…
        </div>
      ) : appointments.length === 0 ? (
        <div className="rounded-2xl border border-[#dedace] bg-[#f7f5ef] p-6">
          <CalendarDays size={22} className="text-[#8c9989]" />
          <p className="mt-3 text-sm font-medium text-[#35433b]">
            No appointments yet
          </p>
          <p className="mt-1 text-xs leading-5 text-[#858276]">
            Add a veterinary visit to start building his care history.
          </p>
        </div>
      ) : (
        appointments.map(appointment => {
          const appointmentDate = new Date(appointment.appointment_at);
          const isUpcoming = appointmentDate >= new Date();

          return (
            
<article
  key={appointment.id}
  className="rounded-2xl border border-[#dedace] bg-[#f7f5ef] p-5"
>
  <div className="flex items-start justify-between gap-3">
    <div>
      <h3 className="text-sm font-medium text-[#35433b]">
        {appointment.clinic}
      </h3>
      <p className="mt-1 text-xs text-[#858276]">
        {new Date(appointment.appointment_at).toLocaleString("en-MY", {
          timeZone: "Asia/Kuala_Lumpur",
          dateStyle: "medium",
          timeStyle: "short",
        })}
      </p>
    </div>

    <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] ${
      isUpcoming
        ? "bg-[#e5ebe1] text-[#536454]"
        : "bg-[#eeece4] text-[#77796f]"
    }`}>
      {isUpcoming ? "Upcoming" : "Past"}
    </span>
  </div>

  <div className="mt-4 border-t border-[#e5e1d7] pt-3">
    <p className="text-[10px] uppercase tracking-wide text-[#898579]">
      Reason for visit
    </p>
    <p className="mt-1 text-sm leading-5 text-[#536454]">
      {appointment.reason}
    </p>

    {appointment.outcome && (
      <div className="mt-4">
        <p className="text-[10px] uppercase tracking-wide text-[#898579]">
          Consultation outcome
        </p>
        <p className="mt-1 whitespace-pre-wrap text-sm leading-5 text-[#536454]">
          {appointment.outcome}
        </p>
      </div>
    )}

    {appointment.follow_up && (
      <div className="mt-4">
        <p className="text-[10px] uppercase tracking-wide text-[#898579]">
          Follow-up
        </p>
        <p className="mt-1 whitespace-pre-wrap text-sm leading-5 text-[#536454]">
          {appointment.follow_up}
        </p>
      </div>
    )}

    <p className="mt-3 text-[10px] text-[#858276]">
      Added by {appointment.created_by}
    </p>

    {editingAppointmentId === appointment.id ? (
      <div className="mt-4 grid gap-3">
        <label className="grid gap-1.5 text-xs text-[#77796f]">
          Consultation outcome
          <textarea
            value={editOutcome}
            onChange={e => setEditOutcome(e.target.value)}
            maxLength={5000}
            placeholder="What did the vet find or recommend?"
            className="min-h-24 rounded-xl border border-[#dedace] bg-white p-3 text-sm text-[#35433b]"
          />
        </label>

        <label className="grid gap-1.5 text-xs text-[#77796f]">
          Follow-up actions
          <textarea
            value={editFollowUp}
            onChange={e => setEditFollowUp(e.target.value)}
            maxLength={5000}
            placeholder="Medication, next appointment, things to monitor..."
            className="min-h-24 rounded-xl border border-[#dedace] bg-white p-3 text-sm text-[#35433b]"
          />
        </label>

        <div className="flex gap-2">
          <button
            onClick={() => {
              setEditingAppointmentId(null);
              setEditOutcome("");
              setEditFollowUp("");
            }}
            className="flex-1 rounded-xl border border-[#dedace] py-2.5 text-xs text-[#77796f]"
          >
            Cancel
          </button>

          <button
            onClick={() => saveAppointmentNotes(appointment.id)}
            disabled={savingAppointmentNotes}
            className="flex-1 rounded-xl bg-[#35433b] py-2.5 text-xs text-white disabled:opacity-50"
          >
            {savingAppointmentNotes ? "Saving…" : "Save notes"}
          </button>
        </div>
      </div>
    ) : (
      <button
        onClick={() => {
          setEditingAppointmentId(appointment.id);
          setEditOutcome(appointment.outcome ?? "");
          setEditFollowUp(appointment.follow_up ?? "");
          setAppointmentError("");
          setAppointmentSuccess("");
        }}
        className="mt-4 rounded-full border border-[#d4d0c4] px-4 py-2 text-xs text-[#536454] hover:bg-white"
      >
        {appointment.outcome || appointment.follow_up
          ? "Edit consultation notes"
          : "Add consultation notes"}
      </button>
    )}
  </div>
</article>

          );
        })

      )}
    </div>

    {/* MEDICATIONS */}
    <div className="mt-10 border-t border-[#dedace] pt-7">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-medium text-[#35433b]">
            Medications
          </h2>
          <p className="mt-1 text-xs text-[#858276]">
            Current and previous prescribed medications
          </p>
        </div>

        <button
          onClick={() => {
            setShowMedicationForm(!showMedicationForm);
            setMedicationError("");
            setMedicationSuccess("");
          }}
          className="flex shrink-0 items-center gap-2 rounded-full bg-[#35433b] px-4 py-2.5 text-xs text-white"
        >
          <Plus size={14} />
          Add medication
        </button>
      </div>

      {showMedicationForm && (
        <div className="mt-5 rounded-2xl border border-[#dedace] bg-[#f7f5ef] p-5">
          <h3 className="text-lg font-medium text-[#35433b]">
            New medication
          </h3>

          <div className="mt-4 grid gap-4">
            <label className="grid gap-1.5 text-xs text-[#77796f]">
              Medication name *
              <input
                value={newMedicationName}
                onChange={e => setNewMedicationName(e.target.value)}
                maxLength={150}
                placeholder="Medication name"
                className="rounded-xl border border-[#dedace] bg-white p-3 text-sm text-[#35433b]"
              />
            </label>

            <label className="grid gap-1.5 text-xs text-[#77796f]">
              Instructions
              <textarea
                value={newMedicationInstructions}
                onChange={e => setNewMedicationInstructions(e.target.value)}
                maxLength={2000}
                placeholder="Dosage and administration instructions as prescribed by the vet"
                className="min-h-20 rounded-xl border border-[#dedace] bg-white p-3 text-sm text-[#35433b]"
              />
            </label>

            <label className="grid gap-1.5 text-xs text-[#77796f]">
              Prescribed by
              <input
                value={newMedicationVet}
                onChange={e => setNewMedicationVet(e.target.value)}
                maxLength={150}
                placeholder="Veterinarian or clinic"
                className="rounded-xl border border-[#dedace] bg-white p-3 text-sm text-[#35433b]"
              />
            </label>

            <label className="grid gap-1.5 text-xs text-[#77796f]">
              Start date *
              <input
                type="date"
                value={newMedicationStart}
                onChange={e => setNewMedicationStart(e.target.value)}
                className="rounded-xl border border-[#dedace] bg-white p-3 text-sm text-[#35433b]"
              />
            </label>

            <label className="grid gap-1.5 text-xs text-[#77796f]">
              End date (optional)
              <input
                type="date"
                value={newMedicationEnd}
                min={newMedicationStart || undefined}
                onChange={e => setNewMedicationEnd(e.target.value)}
                className="rounded-xl border border-[#dedace] bg-white p-3 text-sm text-[#35433b]"
              />
              <span className="text-[10px] text-[#858276]">
                Leave blank if there is no recorded end date.
              </span>
            </label>

            {medicationError && (
              <p className="text-sm text-[#925b4b]">{medicationError}</p>
            )}

            <div className="flex gap-2">
              <button
                onClick={() => setShowMedicationForm(false)}
                className="flex-1 rounded-xl border border-[#dedace] py-3 text-sm text-[#77796f]"
              >
                Cancel
              </button>

              <button
                onClick={createMedication}
                disabled={
                  !newMedicationName.trim() ||
                  !newMedicationStart ||
                  savingMedication
                }
                className="flex-1 rounded-xl bg-[#35433b] py-3 text-sm text-white disabled:opacity-50"
              >
                {savingMedication ? "Saving…" : "Save medication"}
              </button>
            </div>
          </div>
        </div>
      )}

      {medicationSuccess && (
        <p className="mt-4 text-sm text-[#536454]">
          {medicationSuccess}
        </p>
      )}

      {medicationError && !showMedicationForm && (
        <p className="mt-4 text-sm text-[#925b4b]">
          {medicationError}
          <button onClick={loadMedications} className="ml-2 underline">
            Try again
          </button>
        </p>
      )}

      <div className="mt-5 grid gap-3">
        {medicationsLoading ? (
          <p className="rounded-2xl border border-[#dedace] bg-[#f7f5ef] p-5 text-sm text-[#858276]">
            Loading medications…
          </p>
        ) : medications.length === 0 ? (
          <div className="rounded-2xl border border-[#dedace] bg-[#f7f5ef] p-6">
            <Heart size={22} className="text-[#8c9989]" />
            <p className="mt-3 text-sm font-medium text-[#35433b]">
              No medications recorded
            </p>
            <p className="mt-1 text-xs leading-5 text-[#858276]">
              Add prescribed medications to keep their instructions and history together.
            </p>
          </div>
        ) : (
          medications.map(medication => (
  <article
    key={medication.id}
    className="overflow-hidden rounded-2xl border border-[#dedace] bg-[#f7f5ef]"
  >
    <div className="p-5">
      {/* Medication heading */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-medium text-[#35433b]">
            {medication.name}
          </h3>
          <p className="mt-1 text-xs text-[#858276]">
            {medication.active ? "Current medication" : "Previous medication"}
          </p>
        </div>

        <span className={`shrink-0 rounded-full px-3 py-1 text-[10px] font-medium ${
          medication.active
            ? "bg-[#e5ebe1] text-[#536454]"
            : "bg-[#eeece4] text-[#77796f]"
        }`}>
          {medication.active ? "Active" : "Ended"}
        </span>
      </div>

      {/* Medication instructions */}
      {medication.instructions && (
        <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-[#536454]">
          {medication.instructions}
        </p>
      )}

      {/* Medication details */}
      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl bg-[#efede5] p-3">
        <div>
          <p className="text-[10px] text-[#858276]">Started</p>
          <p className="mt-1 text-xs text-[#35433b]">
            {new Date(medication.started_on + "T00:00:00").toLocaleDateString("en-MY")}
          </p>
        </div>

        <div>
          <p className="text-[10px] text-[#858276]">Ended</p>
          <p className="mt-1 text-xs text-[#35433b]">
            {medication.ended_on
              ? new Date(medication.ended_on + "T00:00:00").toLocaleDateString("en-MY")
              : "—"}
          </p>
        </div>

        {medication.prescribed_by && (
          <div className="col-span-2">
            <p className="text-[10px] text-[#858276]">Prescribed by</p>
            <p className="mt-1 text-xs text-[#35433b]">
              {medication.prescribed_by}
            </p>
          </div>
        )}
      </div>

      {/* Edit form */}
      {editingMedicationId === medication.id && (
        <div className="mt-4 grid gap-3 rounded-xl border border-[#dedace] bg-white p-4">
          <h4 className="text-sm font-medium text-[#35433b]">
            Edit medication details
          </h4>

          <label className="grid gap-1.5 text-xs text-[#77796f]">
            Medication name *
            <input
              value={editMedicationName}
              onChange={e => setEditMedicationName(e.target.value)}
              maxLength={150}
              className="rounded-xl border border-[#dedace] p-3 text-sm text-[#35433b]"
            />
          </label>

          <label className="grid gap-1.5 text-xs text-[#77796f]">
            Instructions
            <textarea
              value={editMedicationInstructions}
              onChange={e => setEditMedicationInstructions(e.target.value)}
              maxLength={2000}
              className="min-h-20 rounded-xl border border-[#dedace] p-3 text-sm text-[#35433b]"
            />
          </label>

          <label className="grid gap-1.5 text-xs text-[#77796f]">
            Prescribed by
            <input
              value={editMedicationVet}
              onChange={e => setEditMedicationVet(e.target.value)}
              maxLength={150}
              className="rounded-xl border border-[#dedace] p-3 text-sm text-[#35433b]"
            />
          </label>

          <label className="grid gap-1.5 text-xs text-[#77796f]">
            Start date *
            <input
              type="date"
              value={editMedicationStart}
              onChange={e => setEditMedicationStart(e.target.value)}
              className="rounded-xl border border-[#dedace] p-3 text-sm text-[#35433b]"
            />
          </label>

          <label className="grid gap-1.5 text-xs text-[#77796f]">
            End date
            <input
              type="date"
              value={editMedicationEnd}
              min={editMedicationStart || undefined}
              onChange={e => setEditMedicationEnd(e.target.value)}
              className="rounded-xl border border-[#dedace] p-3 text-sm text-[#35433b]"
            />
            <span className="text-[10px] text-[#858276]">
              Leave blank if there is no recorded end date.
            </span>
          </label>

          <div className="flex gap-2">
            <button
              onClick={() => setEditingMedicationId(null)}
              disabled={savingMedicationEdit}
              className="flex-1 rounded-xl border border-[#dedace] py-2.5 text-xs text-[#77796f]"
            >
              Cancel
            </button>

            <button
              onClick={() => saveMedicationEdit(medication.id)}
              disabled={!editMedicationName.trim() || !editMedicationStart || savingMedicationEdit}
              className="flex-1 rounded-xl bg-[#35433b] py-2.5 text-xs text-white disabled:opacity-50"
            >
              {savingMedicationEdit ? "Saving…" : "Save changes"}
            </button>
          </div>
        </div>
      )}
    </div>

    {/* Observations */}
    <div className="border-t border-[#e5e1d7] px-5 py-3">
      <button
        onClick={() => toggleMedicationObservations(medication.id)}
        className="text-xs font-medium text-[#536454] hover:underline"
      >
        {expandedMedicationId === medication.id
          ? "Hide observations"
          : "View observations"}
      </button>

      {expandedMedicationId === medication.id && (
        <div className="mt-4 grid gap-4">
          <div>
            <label className="mb-2 block text-xs text-[#77796f]">
              Record an observation
            </label>
            <textarea
              value={observationDraft}
              onChange={e => setObservationDraft(e.target.value)}
              maxLength={5000}
              placeholder="Changes in behaviour, appetite, sleep, energy, side effects..."
              className="min-h-24 w-full rounded-xl border border-[#dedace] bg-white p-3 text-sm text-[#35433b]"
            />
            <button
              onClick={() => createMedicationObservation(medication.id)}
              disabled={!observationDraft.trim() || savingObservation}
              className="mt-2 rounded-full bg-[#35433b] px-4 py-2.5 text-xs text-white disabled:opacity-50"
            >
              {savingObservation ? "Saving…" : "Save observation"}
            </button>
          </div>

          {observationError && (
            <p className="text-xs text-[#925b4b]">{observationError}</p>
          )}

          <div className="grid gap-3">
            <p className="text-xs font-medium text-[#77796f]">
              Observation history
            </p>

            {loadingObservations ? (
              <p className="text-xs text-[#858276]">Loading observations…</p>
            ) : (observationsByMedication[medication.id] ?? []).length === 0 ? (
              <p className="text-xs text-[#858276]">
                No observations recorded yet.
              </p>
            ) : (
              (observationsByMedication[medication.id] ?? []).map(note => (
                <div key={note.id} className="rounded-xl bg-white p-3">
                  <p className="whitespace-pre-wrap text-sm leading-5 text-[#35433b]">
                    {note.observation}
                  </p>
                  <p className="mt-2 text-[10px] text-[#858276]">
                    {new Date(note.observed_at).toLocaleString("en-MY", {
                      timeZone: "Asia/Kuala_Lumpur",
                      dateStyle: "medium",
                      timeStyle: "short",
                    })} · {note.recorded_by}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>

    {/* Actions */}
    <div className="flex items-center justify-between border-t border-[#e5e1d7] px-5 py-3">
      <button
        onClick={() => startEditingMedication(medication)}
        className="text-xs font-medium text-[#536454] hover:underline"
      >
        Edit details
      </button>

      {medication.active && (
        <button
          onClick={() => stopMedication(medication.id)}
          disabled={stoppingMedicationId !== null}
          className="text-xs text-[#925b4b] hover:underline disabled:opacity-50"
        >
          {stoppingMedicationId === medication.id
            ? "Stopping…"
            : "Stop medication"}
        </button>
      )}
    </div>
  </article>
))
        )}
      </div>
    </div>
  </div>
)}



      </section>


      <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-[#d9d5c9] bg-[#f7f5ef]/95 px-2 pb-[max(env(safe-area-inset-bottom),10px)] pt-2 backdrop-blur">
        <div className="mx-auto flex max-w-lg justify-around">
          {tabs.map(({ name, icon: Icon }) => (
            <button key={name} onClick={() => setActive(name)}
              className={`flex min-w-14 flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[10px] ${
                active === name ? "text-[#35433b]" : "text-[#a19b8d]"
              }`}>
              <Icon size={19} strokeWidth={active === name ? 2.2 : 1.6} />
              <span className={active === name ? "font-semibold" : ""}>{name}</span>
            </button>
          ))}
        </div>
      </nav>
    </main>
  );
}
