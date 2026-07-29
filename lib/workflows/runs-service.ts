import { createClient } from "@/lib/supabase/server";

export interface WorkflowRunRecord {
  id: string;
  workflow_id: string;
  user_id: string;
  status: 'running' | 'completed' | 'failed';
  started_at: string;
  completed_at: string | null;
  duration_ms: number | null;
  logs: any; // JSONB structure
  result: any; // JSONB structure
  created_at: string;
  workflows?: {
    name: string;
  } | null;
}

export type WorkflowRunInsert = Omit<WorkflowRunRecord, 'id' | 'created_at' | 'workflows'>;

/**
 * Inserts a new run record into 'workflow_runs' table in Supabase.
 * Falls back to returning a mock run record if the table doesn't exist yet.
 */
export async function saveRun(run: Partial<WorkflowRunInsert>): Promise<WorkflowRunRecord> {
  const supabase = await createClient();

  const dbPayload = {
    workflow_id: run.workflow_id,
    user_id: run.user_id,
    status: run.status || 'running',
    started_at: run.started_at || new Date().toISOString(),
    completed_at: run.completed_at || null,
    duration_ms: run.duration_ms || null,
    logs: run.logs || [],
    result: run.result || null
  };

  const { data, error } = await supabase
    .from("workflow_runs")
    .insert(dbPayload)
    .select()
    .single();

  if (error) {
    console.warn("Unable to save workflow run record (workflow_runs table may be missing). Error:", error.message);
    // Graceful fallback: return simulated record so testing is not blocked
    return {
      id: `fallback-run-${Math.random().toString(36).substring(7)}`,
      created_at: new Date().toISOString(),
      workflow_id: dbPayload.workflow_id || "",
      user_id: dbPayload.user_id || "",
      status: dbPayload.status as any,
      started_at: dbPayload.started_at,
      completed_at: dbPayload.completed_at,
      duration_ms: dbPayload.duration_ms,
      logs: dbPayload.logs,
      result: dbPayload.result
    };
  }

  return data as WorkflowRunRecord;
}

/**
 * Updates an existing run record in 'workflow_runs' table.
 */
export async function updateRun(id: string, run: Partial<WorkflowRunInsert>): Promise<boolean> {
  if (id.startsWith("fallback-run-")) {
    console.log(`[UpdateRunFallback] Mock updating local execution state for: ${id}`);
    return true;
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("workflow_runs")
    .update(run)
    .eq("id", id);

  if (error) {
    console.warn(`Failed to update run record ${id}:`, error.message);
    return false;
  }
  return true;
}

/**
 * Retrieves all runs for a specific user.
 * Joins workflow table to fetch names.
 */
export async function getRuns(userId: string): Promise<WorkflowRunRecord[]> {
  if (!userId) {
    throw new Error("User ID is required to retrieve runs history.");
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("workflow_runs")
    .select(`
      id,
      workflow_id,
      user_id,
      status,
      started_at,
      completed_at,
      duration_ms,
      logs,
      result,
      created_at,
      workflows (
        name
      )
    `)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.warn("Unable to fetch workflow runs history (workflow_runs table may be missing). Error:", error.message);
    return [];
  }

  if (!data) {
    return [];
  }

  return data.map((item: any) => {
    const w = Array.isArray(item.workflows) ? item.workflows[0] : item.workflows;
    return {
      id: item.id,
      workflow_id: item.workflow_id,
      user_id: item.user_id,
      status: item.status,
      started_at: item.started_at,
      completed_at: item.completed_at,
      duration_ms: item.duration_ms,
      logs: item.logs,
      result: item.result,
      created_at: item.created_at,
      workflows: w ? { name: String(w.name || "Unnamed Workflow") } : null
    };
  });
}
