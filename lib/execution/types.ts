export interface NodeExecutionResult {
  success: boolean;
  output: any;
  duration: number; // in ms
  memoryEstimate?: number; // estimated memory usage in bytes
  error?: {
    message: string;
    stack?: string;
  };
}

export type NodeExecutorFn = (
  node: any,
  context: Record<string, any>,
  logger: ExecutionLogger
) => Promise<NodeExecutionResult>;

export interface LogEntry {
  timestamp: string;
  level: 'info' | 'warn' | 'error';
  message: string;
}

export interface ExecutionLogger {
  info(msg: string): void;
  warn(msg: string): void;
  error(msg: string): void;
  getLogs(): LogEntry[];
  getRawLogs(): string[];
}

export interface WorkflowExecutionRecord {
  id?: string;
  workflow_id: string;
  user_id: string;
  status: 'running' | 'completed' | 'failed';
  started_at?: string;
  completed_at?: string;
  duration_ms?: number;
  logs?: LogEntry[];
  result?: any;
}
