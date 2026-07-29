import { NodeExecutorFn } from './types';
import {
  executeTrigger,
  executeApi,
  executeAi,
  executeNotification,
  executeStorage,
  executeExtract,
  executeFileUpload
} from './executor';

const registry: Record<string, NodeExecutorFn> = {};

/**
 * Registers an executor handler for a given node type.
 */
export function registerExecutor(type: string, fn: NodeExecutorFn) {
  registry[type.toLowerCase()] = fn;
}

/**
 * Resolves an executor handler for a given node type.
 */
export function getExecutor(type: string): NodeExecutorFn | null {
  return registry[type.toLowerCase()] || null;
}

// ----------------------------------------------------
// Node Executor Initial Registrations
// ----------------------------------------------------
registerExecutor('trigger', executeTrigger);
registerExecutor('manual', executeTrigger);
registerExecutor('api', executeApi);
registerExecutor('ai', executeAi);
registerExecutor('notification', executeNotification);
registerExecutor('email', executeNotification);
registerExecutor('storage', executeStorage);
registerExecutor('file_upload', executeFileUpload);
registerExecutor('ocr', executeExtract);
registerExecutor('extract', executeExtract);
registerExecutor('pdf_extract', executeExtract);

