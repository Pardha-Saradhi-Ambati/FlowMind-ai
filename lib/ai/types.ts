export interface WorkflowNode {
    id: string;
    label: string;
    icon: string;
    description?: string;
}

export interface WorkflowEdge {
    id: string;
    source: string;
    target: string;
}

export interface Workflow {
    id: string;
    name: string;
    status: 'Active' | 'Paused' | 'Failed';
    successRate: string;
    runCount: number;
    lastRun: string;
    trigger: string;
    nodes: WorkflowNode[];
    execTime: string;
    confidence: string;
    complexity: 'Low' | 'Medium' | 'High';
    category: string;
}

export interface WorkflowResponse {
    status: 'ready' | 'generating' | 'error';
    message: string;
    workflow?: Workflow;
}
