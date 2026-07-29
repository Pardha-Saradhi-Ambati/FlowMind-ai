import { ExecutionLogger } from './logger';

export interface NodePayload {
  id: string;
  type: string;
  label: string;
  configuration?: Record<string, any>;
}

export async function runNode(node: NodePayload, logger: ExecutionLogger, context: Record<string, any>): Promise<any> {
  logger.info(`Starting execution of node [${node.id}] (${node.label}) of type "${node.type}"`);

  // Simulated latency for realistic visualization
  await new Promise((resolve) => setTimeout(resolve, 200 + Math.random() * 250));

  const config = node.configuration || {};

  switch (node.type?.toLowerCase()) {
    case 'api':
      const url = config.url || config.endpoint || 'https://api.example.com/v1/trigger';
      const method = config.method || 'POST';
      logger.info(`HTTP Request: ${method} ${url}`);
      logger.info(`Headers parsed: Authorization: Bearer *****, Content-Type: application/json`);
      logger.info(`HTTP Response: 200 OK`);
      context[`node_${node.id}_output`] = { success: true, status: 200, data: { message: "Mock API response successfully received" } };
      break;

    case 'ai':
      const prompt = config.prompt || 'Summarize invoice details';
      logger.info(`AI Prompt template initialized: "${prompt}"`);
      logger.info(`Invoking AI Model (model: gpt-4o-mini-preview)...`);
      logger.info(`Token count: 82 input tokens, 240 output tokens.`);
      logger.info(`AI response generated successfully.`);
      context[`node_${node.id}_output`] = { text: `Simulated summary payload output for prompt: ${prompt}` };
      break;

    case 'email':
      const to = config.to || 'finance-alerts@example.com';
      const subject = config.subject || 'Automated FlowPilot Summary Report';
      logger.info(`Preparing MIME envelope message...`);
      logger.info(`SMTP Client connecting to smtp.flowpilot.internal:587...`);
      logger.info(`SMTP TLS Connection established.`);
      logger.info(`Sending email to: <${to}>, Subject: "${subject}"`);
      logger.info(`SMTP status code: 250 OK (Message accepted for delivery)`);
      break;

    case 'notification':
      const channel = config.channel || '#ops-dashboard';
      const message = config.message || 'Workflow alert generated';
      logger.info(`Sending Slack integration webhook notification...`);
      logger.info(`Post payload dispatched: channel: "${channel}", message: "${message}"`);
      logger.info(`Slack server responded with: ok`);
      break;

    case 'file_upload':
      const fileName = config.fileName || 'report_invoice.pdf';
      logger.info(`Accessing local file stream: "${fileName}"...`);
      logger.info(`File size: 1.45 MB. Uploading to FlowPilot storage buckets...`);
      logger.info(`Multipart chunk upload completed. 100% complete.`);
      logger.info(`Resource URI generated: https://storage.flowpilot.ai/files/${fileName}`);
      break;

    case 'schedule':
      const cron = config.cron || '*/15 * * * *';
      logger.info(`Parsing CRON expression: "${cron}"`);
      logger.info(`Chronometer service registered successfully.`);
      break;

    default:
      logger.warn(`Node type "${node.type}" is not supported by this runner version. Skipping node execution...`);
      break;
  }

  logger.info(`Completed execution of node [${node.id}] successfully.`);
}
