import { ExecutionLogger } from './logger';
import { runNode, NodePayload } from './node-runner';

export interface WorkflowRunResult {
  status: 'Success' | 'Failed';
  startedAt: string;
  finishedAt: string;
  durationMs: number;
  logs: string[];
}

export async function executeWorkflow(workflowJson: any): Promise<WorkflowRunResult> {
  const logger = new ExecutionLogger();
  const startedAt = new Date().toISOString();
  const startTime = Date.now();

  logger.info(`Starting FlowPilot AI Workflow Execution Engine v1.0.0`);

  const name = workflowJson.name || 'Unnamed Workflow';
  logger.info(`Target workflow: "${name}"`);

  if (workflowJson.trigger) {
    const triggerType = workflowJson.trigger.type || 'manual';
    logger.info(`Trigger system active: type = "${triggerType}"`);
    if (workflowJson.trigger.configuration) {
      logger.info(`Trigger settings: ${JSON.stringify(workflowJson.trigger.configuration)}`);
    }
  }

  const nodes: NodePayload[] = workflowJson.nodes || [];
  logger.info(`Engine detected ${nodes.length} nodes to compile and execute.`);

  const context: Record<string, any> = {};
  let status: 'Success' | 'Failed' = 'Success';

  try {
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      logger.info(`[Step ${i + 1}/${nodes.length}] Initializing...`);
      await runNode(node, logger, context);
    }
  } catch (err: any) {
    status = 'Failed';
    logger.error(`Engine encountered a critical execution error: ${err.message || err}`);
  }

  const finishedAt = new Date().toISOString();
  const durationMs = Date.now() - startTime;
  logger.info(`Workflow execution finished with status: ${status}`);
  logger.info(`Performance Metrics: Total Duration = ${durationMs}ms`);

  return {
    status,
    startedAt,
    finishedAt,
    durationMs,
    logs: logger.getLogs()
  };
}
