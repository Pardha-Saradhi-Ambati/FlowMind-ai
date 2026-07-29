/**
 * Represents a saved workflow row in the Supabase 'workflows' table.
 */
export interface WorkflowRecord {
    id: string;
    user_id: string;
    name: string;
    description: string | null;
    prompt: string | null;
    workflow_json: Record<string, any>;
    status: string;
    created_at: string;
    updated_at: string;
}

/**
 * Payload interface for inserting a new workflow record.
 */
export interface WorkflowInsert {
    id?: string;
    user_id: string;
    name: string;
    description?: string | null;
    prompt?: string | null;
    workflow_json: Record<string, any>;
    status?: string;
    created_at?: string;
    updated_at?: string;
}

/**
 * Payload interface for updating an existing workflow record.
 */
export interface WorkflowUpdate {
    name?: string;
    description?: string | null;
    prompt?: string | null;
    workflow_json?: Record<string, any>;
    status?: string;
    updated_at?: string;
}
