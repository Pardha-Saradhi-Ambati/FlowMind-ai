import { createClient } from "@/lib/supabase/server";
import { WorkflowRecord, WorkflowInsert, WorkflowUpdate } from "@/types/database";

/**
 * Saves a new generated workflow to the 'workflows' database table.
 */
export async function saveWorkflow(
    userId: string,
    name: string,
    description: string | null,
    prompt: string,
    workflowJson: Record<string, any>,
    status: string = "active"
): Promise<WorkflowRecord> {
    if (!userId) {
        throw new Error("User ID is required to save a workflow.");
    }

    const supabase = await createClient();

    const dbPayload: WorkflowInsert = {
        user_id: userId,
        name,
        description,
        prompt,
        workflow_json: workflowJson,
        status,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
        .from("workflows")
        .insert(dbPayload)
        .select()
        .single();

    if (error) {
        console.error("Supabase insert workflow error:", error);
        throw new Error(`Unable to save workflow: ${error.message}`);
    }

    return data as WorkflowRecord;
}

/**
 * Fetches all workflow records belonging to a user.
 */
export async function getUserWorkflows(userId: string): Promise<WorkflowRecord[]> {
    if (!userId) {
        throw new Error("User ID is required to retrieve workflows.");
    }

    const supabase = await createClient();

    const { data, error } = await supabase
        .from("workflows")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Supabase fetch workflows error:", error);
        throw new Error(`Unable to retrieve workflows: ${error.message}`);
    }

    return data as WorkflowRecord[];
}

/**
 * Retrieves a single workflow by its ID.
 */
export async function getWorkflowById(id: string): Promise<WorkflowRecord | null> {
    if (!id) {
        throw new Error("Workflow ID is required to fetch details.");
    }

    const supabase = await createClient();

    const { data, error } = await supabase
        .from("workflows")
        .select("*")
        .eq("id", id)
        .maybeSingle();

    if (error) {
        console.error("Supabase fetch workflow by ID error:", error);
        throw new Error(`Unable to retrieve workflow: ${error.message}`);
    }

    return data as WorkflowRecord | null;
}

/**
 * Deletes a workflow by its ID.
 */
export async function deleteWorkflow(id: string): Promise<void> {
    if (!id) {
        throw new Error("Workflow ID is required to delete a workflow.");
    }

    const supabase = await createClient();

    const { error } = await supabase
        .from("workflows")
        .delete()
        .eq("id", id);

    if (error) {
        console.error("Supabase delete workflow error:", error);
        throw new Error(`Unable to delete workflow: ${error.message}`);
    }
}

/**
 * Renames an existing workflow by its ID.
 */
export async function renameWorkflow(id: string, newName: string): Promise<WorkflowRecord> {
    if (!id) {
        throw new Error("Workflow ID is required to rename.");
    }
    if (!newName || !newName.trim()) {
        throw new Error("New workflow name cannot be empty.");
    }

    const supabase = await createClient();

    const updatePayload: WorkflowUpdate = {
        name: newName.trim(),
        updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
        .from("workflows")
        .update(updatePayload)
        .eq("id", id)
        .select()
        .single();

    if (error) {
        console.error("Supabase rename workflow error:", error);
        throw new Error(`Unable to rename workflow: ${error.message}`);
    }

    return data as WorkflowRecord;
}

/**
 * Updates an existing workflow by its ID.
 */
export async function updateWorkflow(
    id: string,
    updates: Partial<WorkflowUpdate>
): Promise<WorkflowRecord> {
    if (!id) {
        throw new Error("Workflow ID is required to update.");
    }

    const supabase = await createClient();

    const updatePayload: WorkflowUpdate = {
        ...updates,
        updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
        .from("workflows")
        .update(updatePayload)
        .eq("id", id)
        .select()
        .single();

    if (error) {
        console.error("Supabase update workflow error:", error);
        throw new Error(`Unable to update workflow: ${error.message}`);
    }

    return data as WorkflowRecord;
}
