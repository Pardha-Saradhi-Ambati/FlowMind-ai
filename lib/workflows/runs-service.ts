import { createClient } from "@/lib/supabase/server";
import fs from "fs";
import path from "path";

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
  
  // Production columns
  finished_at?: string | null;
  summary?: string | null;
  page_count?: number | null;
  word_count?: number | null;
  file_name?: string | null;
  drive_url?: string | null;
  drive_file_id?: string | null;
  drive_status?: string | null;
  email_status?: string | null;
  recipient?: string | null;
  subject?: string | null;
  sent_at?: string | null;
  provider_response?: any;
  error_message?: string | null;

  workflows?: {
    name: string;
  } | null;
}

export type WorkflowRunInsert = Omit<WorkflowRunRecord, 'id' | 'created_at' | 'workflows'>;

function getFallbackFilePath() {
  const dir = path.join(process.cwd(), 'public', 'uploads');
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return path.join(dir, 'workflow_runs.json');
}

export function readFallbackRuns(): any[] {
  try {
    const filePath = getFallbackFilePath();
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify([]));
      return [];
    }
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data || '[]');
  } catch (err) {
    console.error("[FallbackDB] Failed to read runs:", err);
    return [];
  }
}

export function writeFallbackRuns(runs: any[]) {
  try {
    const filePath = getFallbackFilePath();
    fs.writeFileSync(filePath, JSON.stringify(runs, null, 2));
  } catch (err) {
    console.error("[FallbackDB] Failed to write runs:", err);
  }
}

/**
 * Inserts a new run record into 'workflow_runs' table in Supabase.
 * Falls back to returning a mock run record if the table doesn't exist yet.
 */
export async function saveRun(run: Partial<WorkflowRunInsert>): Promise<WorkflowRunRecord> {
  const supabase = await createClient();

  const dbPayload: Record<string, any> = {
    workflow_id: run.workflow_id,
    user_id: run.user_id,
    status: run.status || 'running',
    started_at: run.started_at || new Date().toISOString(),
    completed_at: run.completed_at || null,
    duration_ms: run.duration_ms || null,
    logs: run.logs || [],
    result: run.result || null,
    
    // Add columns
    finished_at: run.finished_at || null,
    summary: run.summary || null,
    page_count: run.page_count || null,
    word_count: run.word_count || null,
    file_name: run.file_name || null,
    drive_url: run.drive_url || null,
    drive_file_id: run.drive_file_id || null,
    drive_status: run.drive_status || null,
    email_status: run.email_status || null,
    recipient: run.recipient || null,
    subject: run.subject || null,
    sent_at: run.sent_at || null,
    provider_response: run.provider_response || null,
    error_message: run.error_message || null
  };

  let runRecord: any = null;
  let insertErrorMsg = "";

  try {
    const response = await supabase
      .from("workflow_runs")
      .insert(dbPayload)
      .select()
      .single();
    
    let { data, error } = response;

    if (error && (error.message.includes("column") || error.code === "P0002" || error.code === "42703")) {
      console.warn("[saveRun] Missing columns on workflow_runs table, retrying with fallback payload inside result JSONB.");
      const fallbackPayload = {
        workflow_id: dbPayload.workflow_id,
        user_id: dbPayload.user_id,
        status: dbPayload.status,
        started_at: dbPayload.started_at,
        completed_at: dbPayload.completed_at,
        duration_ms: dbPayload.duration_ms,
        logs: dbPayload.logs,
        result: {
          ...(dbPayload.result || {}),
          finished_at: dbPayload.finished_at,
          summary: dbPayload.summary,
          page_count: dbPayload.page_count,
          word_count: dbPayload.word_count,
          file_name: dbPayload.file_name,
          drive_url: dbPayload.drive_url,
          drive_file_id: dbPayload.drive_file_id,
          drive_status: dbPayload.drive_status,
          email_status: dbPayload.email_status,
          recipient: dbPayload.recipient,
          subject: dbPayload.subject,
          sent_at: dbPayload.sent_at,
          provider_response: dbPayload.provider_response,
          error_message: dbPayload.error_message
        }
      };
      const retry = await supabase
        .from("workflow_runs")
        .insert(fallbackPayload)
        .select()
        .single();
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      insertErrorMsg = error.message;
      console.warn("Unable to save workflow run record (workflow_runs table may be missing or locked). Error:", error.message);
    } else {
      runRecord = data;
    }
  } catch (err: any) {
    insertErrorMsg = err.message || String(err);
    console.warn("Exception during saveRun database execution:", err);
  }

  // Save to the local fallback JSON database
  try {
    const localRun = {
      id: runRecord?.id || `fallback-run-${Math.random().toString(36).substring(7)}`,
      created_at: new Date().toISOString(),
      ...dbPayload
    };
    const currentRuns = readFallbackRuns();
    currentRuns.push(localRun);
    writeFallbackRuns(currentRuns);
    console.log(`[FallbackDB] Saved execution ${localRun.id} locally.`);
    
    if (!runRecord) {
      runRecord = localRun;
    }
  } catch (err) {
    console.error("[FallbackDB] saveRun fallback write error:", err);
  }

  return runRecord as WorkflowRunRecord;
}

/**
 * Updates an existing run record in 'workflow_runs' table.
 */
export async function updateRun(id: string, run: Partial<WorkflowRunInsert>): Promise<boolean> {
  const supabase = await createClient();
  
  const dbPayload: Record<string, any> = {
    status: run.status,
    completed_at: run.completed_at,
    duration_ms: run.duration_ms,
    logs: run.logs,
    result: run.result,
    
    // Add columns
    finished_at: run.finished_at,
    summary: run.summary,
    page_count: run.page_count,
    word_count: run.word_count,
    file_name: run.file_name,
    drive_url: run.drive_url,
    drive_file_id: run.drive_file_id,
    drive_status: run.drive_status,
    email_status: run.email_status,
    recipient: run.recipient,
    subject: run.subject,
    sent_at: run.sent_at,
    provider_response: run.provider_response,
    error_message: run.error_message
  };

  // Clean undefined fields so Supabase does not fail or overwrite with undefined
  Object.keys(dbPayload).forEach(key => {
    if (dbPayload[key] === undefined) {
      delete dbPayload[key];
    }
  });

  if (!id.startsWith("fallback-run-")) {
    try {
      let { error } = await supabase
        .from("workflow_runs")
        .update(dbPayload)
        .eq("id", id);

      if (error && (error.message.includes("column") || error.code === "P0002" || error.code === "42703")) {
        console.warn("[updateRun] Missing columns on workflow_runs table, retrying with fallback update inside result JSONB.");
        
        const fallbackPayload: Record<string, any> = {
          status: run.status,
          completed_at: run.completed_at,
          duration_ms: run.duration_ms,
          logs: run.logs,
          result: {
            ...(run.result || {}),
            finished_at: run.finished_at,
            summary: run.summary,
            page_count: run.page_count,
            word_count: run.word_count,
            file_name: run.file_name,
            drive_url: run.drive_url,
            drive_file_id: run.drive_file_id,
            drive_status: run.drive_status,
            email_status: run.email_status,
            recipient: run.recipient,
            subject: run.subject,
            sent_at: run.sent_at,
            provider_response: run.provider_response,
            error_message: run.error_message
          }
        };
        
        Object.keys(fallbackPayload).forEach(key => {
          if (fallbackPayload[key] === undefined) {
            delete fallbackPayload[key];
          }
        });

        const retry = await supabase
          .from("workflow_runs")
          .update(fallbackPayload)
          .eq("id", id);
        error = retry.error;
      }

      if (error) {
        console.warn(`Failed to update DB run record ${id}:`, error.message);
      }
    } catch (dbErr: any) {
      console.warn(`Exception during updateRun DB update for ${id}:`, dbErr.message || String(dbErr));
    }
  }

  // Update in the local fallback JSON database!
  try {
    const currentRuns = readFallbackRuns();
    const idx = currentRuns.findIndex(r => r.id === id);
    if (idx !== -1) {
      currentRuns[idx] = {
        ...currentRuns[idx],
        ...dbPayload,
        completed_at: dbPayload.completed_at || currentRuns[idx].completed_at || new Date().toISOString()
      };
      writeFallbackRuns(currentRuns);
      console.log(`[FallbackDB] Updated execution ${id} locally.`);
    }
  } catch (err) {
    console.error("[FallbackDB] updateRun fallback write error:", err);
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

  let dbRuns: WorkflowRunRecord[] = [];
  try {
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
      console.warn("Supabase failed to select from workflow_runs table:", error.message);
    } else if (data) {
      dbRuns = data.map((item: any) => {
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
  } catch (dbErr: any) {
    console.warn("Exception while fetching runs from Supabase:", dbErr.message || String(dbErr));
  }

  // Load and merge local fallback runs
  try {
    const localRuns = readFallbackRuns().filter(r => r.user_id === userId);
    
    // Resolve workflow names dynamically
    let workflowMap: Record<string, string> = {};
    try {
      const supabase = await createClient();
      const { data: workflows } = await supabase.from("workflows").select("id, name");
      if (workflows) {
        workflows.forEach(w => {
          workflowMap[w.id] = w.name;
        });
      }
    } catch (wfErr) {
      console.warn("[FallbackDB] Failed to load workflows list for mapping names:", wfErr);
    }

    const localMapped: WorkflowRunRecord[] = localRuns.map(r => {
      // Map root results fields for local details
      const resultObj = r.result || {};
      return {
        id: r.id,
        workflow_id: r.workflow_id,
        user_id: r.user_id,
        status: r.status,
        started_at: r.started_at,
        completed_at: r.completed_at,
        duration_ms: r.duration_ms,
        logs: r.logs,
        result: r.result,
        created_at: r.created_at || r.started_at,
        
        finished_at: r.finished_at || r.completed_at || null,
        summary: r.summary || resultObj.aiSummary || resultObj.ai_summary || null,
        page_count: r.page_count || resultObj.pdfPageCount || resultObj.page_count || null,
        word_count: r.word_count || resultObj.pdfWordCount || resultObj.word_count || null,
        file_name: r.file_name || resultObj.pdfName || resultObj.filename || null,
        drive_url: r.drive_url || resultObj.driveUrl || resultObj.drive_url || null,
        drive_file_id: r.drive_file_id || resultObj.driveFileId || null,
        drive_status: r.drive_status || resultObj.driveStatus || null,
        email_status: r.email_status || resultObj.emailStatus || null,
        recipient: r.recipient || resultObj.recipient || null,
        subject: r.subject || resultObj.subject || null,
        sent_at: r.sent_at || null,
        provider_response: r.provider_response || null,
        error_message: r.error_message || (resultObj.error ? resultObj.error.message : null),
        
        workflows: {
          name: workflowMap[r.workflow_id] || "Generated Workflow"
        }
      };
    });

    // Merge database runs and local mapped runs, deduplicating by run ID
    const mergedMap = new Map<string, WorkflowRunRecord>();
    dbRuns.forEach(r => mergedMap.set(r.id, r));
    localMapped.forEach(r => mergedMap.set(r.id, r));

    const merged = Array.from(mergedMap.values());
    merged.sort((a, b) => new Date(b.started_at).getTime() - new Date(a.started_at).getTime());
    return merged;
  } catch (fallbackErr) {
    console.error("[FallbackDB] Failed to load or merge local executions fallback:", fallbackErr);
    return dbRuns;
  }
}
