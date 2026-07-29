/**
 * WorkflowStatus defines the lifecycle states of a workflow or its execution.
 */
export enum WorkflowStatus {
    DRAFT = 'draft',
    ACTIVE = 'active',
    PAUSED = 'paused',
    FAILED = 'failed',
    COMPLETED = 'completed'
}

/**
 * Supported trigger events that can initiate workflow executions.
 */
export type WorkflowTriggerType = 
    | 'file_upload'
    | 'schedule'
    | 'webhook'
    | 'email'
    | 'manual';

/**
 * WorkflowTrigger defines the entry point / invocation mechanism of the workflow,
 * including its type and specific run-time configuration (e.g., webhook urls, schedule cron expressions).
 */
export interface WorkflowTrigger {
    type: WorkflowTriggerType;
    configuration?: Record<string, any>;
}

/**
 * WorkflowNodePosition defines the 2D coordinate position of the node in the UI canvas.
 */
export interface WorkflowNodePosition {
    x: number;
    y: number;
}

/**
 * WorkflowNode represents an individual step or action block within the workflow graph.
 */
export interface WorkflowNode {
    id: string;
    type: string;
    label: string;
    position: WorkflowNodePosition;
    configuration: Record<string, any>;
}

/**
 * WorkflowEdge represents a directed connection between two nodes in the workflow graph.
 */
export interface WorkflowEdge {
    id?: string;
    source: string;
    target: string;
    label?: string;
}

/**
 * WorkflowMetadata contains audit logs, execution metrics, and general classification details.
 */
export interface WorkflowMetadata {
    createdAt?: string;
    updatedAt?: string;
    version?: string;
    author?: string;
    tags?: string[];
    category?: string;
    complexity?: 'Low' | 'Medium' | 'High' | string;
    [key: string]: any;
}

/**
 * Workflow represents the complete graph and configuration definition of a FlowPilot AI workflow.
 */
export interface Workflow {
    id: string;
    name: string;
    description?: string;
    trigger: WorkflowTrigger;
    nodes: WorkflowNode[];
    edges: WorkflowEdge[];
    metadata?: WorkflowMetadata;
}

/**
 * WorkflowExecution tracks the execution history and state of a workflow run instance.
 */
export interface WorkflowExecution {
    id: string;
    workflowId: string;
    status: WorkflowStatus;
    startedAt: string;
    finishedAt?: string;
    error?: string;
    triggerPayload?: Record<string, any>;
}
