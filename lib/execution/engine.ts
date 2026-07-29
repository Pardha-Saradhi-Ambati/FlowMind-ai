import { saveRun, updateRun } from "@/lib/workflows/runs-service";
import { getWorkflowById } from "@/lib/workflows/service";
import { StructuredLogger } from "./logger";
import { getExecutor } from "./registry";
import { interpolateObject } from "./executor";
import { parsePdf } from "./pdf-helper";

/**
 * Sequential engine execution flow orchestrator. Runs nodes one-by-one.
 */
export async function startWorkflowExecution(
  workflowId: string, 
  userId: string,
  fileDetails?: { path: string; name: string }
): Promise<any> {
  const logger = new StructuredLogger();
  const startTime = Date.now();
  const startedAt = new Date().toISOString();

  logger.info(`Starting Workflow Execution Engine v1.0`);

  // 1. Insert run history database record in status 'running'
  let runRecord: any = null;
  try {
    runRecord = await saveRun({
      workflow_id: workflowId,
      user_id: userId,
      status: 'running',
      started_at: startedAt,
      completed_at: null,
      duration_ms: null,
      logs: [],
      result: null
    });
    logger.info(`Created run record. Run ID: ${runRecord.id}`);
  } catch (dbErr: any) {
    console.warn("Could not insert run record, proceeding with memory tracking. Error:", dbErr.message);
  }

  const runId = runRecord?.id || `fallback-run-${Math.random().toString(36).substring(7)}`;

  // 2. Load the workflow blueprint
  const workflow = await getWorkflowById(workflowId);
  if (!workflow) {
    logger.error(`Workflow ${workflowId} not found in database.`);
    const duration = Date.now() - startTime;
    const errorLogs = logger.getLogs();
    
    await updateRun(runId, {
      status: 'failed',
      completed_at: new Date().toISOString(),
      duration_ms: duration,
      logs: errorLogs,
      result: { error: 'Workflow not found' }
    });
    
    return {
      success: false,
      runId,
      durationMs: duration,
      logs: logger.getRawLogs(),
      result: { error: 'Workflow not found' }
    };
  }

  const wjson = workflow.workflow_json;
  const nodes = wjson.nodes || [];
  logger.info(`Loaded workflow "${workflow.name}" containing ${nodes.length} nodes.`);

  const context: Record<string, any> = {
    pdf: {
      path: fileDetails?.path || '',
      name: fileDetails?.name || '',
      fileName: fileDetails?.name || '',
      text: '',
      extractedText: '',
      pageCount: 0,
      wordCount: 0
    }
  };

  // If a file was uploaded, try to parse it immediately to pre-populate context.pdf
  if (fileDetails && fileDetails.path) {
    try {
      logger.info(`Auto-extracting text from uploaded PDF file: ${fileDetails.name}`);
      const pdfData = await parsePdf(fileDetails.path);
      context.pdf.text = pdfData.text;
      context.pdf.extractedText = pdfData.text;
      context.pdf.pageCount = pdfData.pageCount;
      context.pdf.wordCount = pdfData.wordCount;
      logger.info(`Auto-extracted ${pdfData.text.length} characters.`);
    } catch (parseErr: any) {
      logger.warn(`Auto-extraction failed. Node-level extraction will attempt to run. Error: ${parseErr.message}`);
    }
  }

  let overallStatus: 'completed' | 'failed' = 'completed';
  let failureNodeId = '';
  let failureError = null;

  // 3. Sequential Node-by-Node Execution Loop
  for (const node of nodes) {
    const nodeStartTime = Date.now();
    
    try {
      const type = String(node.type || '').toLowerCase();
      const executor = getExecutor(type);
      
      if (!executor) {
        logger.warn(`Node type "${node.type}" is unsupported. Skipping step...`);
        continue;
      }

      // Interpolate parameters in node configuration using context outputs from previous steps
      const interpolatedNode = {
        ...node,
        configuration: interpolateObject(node.configuration || {}, context)
      };

      const label = String(node.label || '').toLowerCase();
      const isPdfUploadNode = type === 'file_upload' || label.includes('pdf upload') || label.includes('upload pdf') || (type === 'trigger' && label.includes('upload'));

      let result;
      if (isPdfUploadNode && !context.pdf?.path) {
        logger.error("PDF validation failed.");
        logger.error("Workflow stopped because no input file was provided.");
        
        result = {
          success: false,
          output: null,
          duration: Date.now() - nodeStartTime,
          error: {
            message: "Please upload a PDF to continue."
          }
        };
      } else {
        // Run node
        result = await executor(interpolatedNode, context, logger);
      }
      
      if (!result.success) {
        overallStatus = 'failed';
        failureNodeId = String(node.id || node.label);
        failureError = result.error || { message: 'Node runner returned false status.' };
        logger.error(`Node [${node.label}] failed in ${result.duration}ms.`);
        break;
      }

      // Save outputs to context (both under node ID and type name for easy access)
      context[type] = result.output;
      if (node.id) {
        context[String(node.id)] = result.output;
      }
      
      logger.info(`Node [${node.label}] succeeded in ${result.duration}ms.`);
    } catch (err: any) {
      overallStatus = 'failed';
      failureNodeId = String(node.id || node.label);
      failureError = { message: err.message || String(err), stack: err.stack };
      logger.error(`Error running node [${node.label}]: ${err.message || err}`);
      break;
    }
  }

  const completedAt = new Date().toISOString();
  const durationMs = Date.now() - startTime;
  logger.info(`Workflow execution finished with status: ${overallStatus} in ${durationMs}ms`);

  const logsPayload = logger.getLogs();
  const resultPayload = overallStatus === 'completed'
    ? { 
        success: true, 
        pdfName: context.pdf?.fileName || context.pdf?.name || null,
        pdfPageCount: context.pdf?.pageCount !== undefined ? context.pdf.pageCount : null,
        pdfWordCount: context.pdf?.wordCount !== undefined ? context.pdf.wordCount : null,
        aiSummary: context.ai?.summary || null,
        outputs: context 
      }
    : { 
        success: false, 
        pdfName: context.pdf?.fileName || context.pdf?.name || null,
        failedNodeId: failureNodeId, 
        error: failureError 
      };

  // 4. Update run history database record
  try {
    await updateRun(runId, {
      status: overallStatus,
      completed_at: completedAt,
      duration_ms: durationMs,
      logs: logsPayload,
      result: resultPayload
    });
  } catch (updateErr: any) {
    console.warn("Could not save execution update to database. Error:", updateErr.message);
  }

  return {
    success: overallStatus === 'completed',
    runId,
    durationMs,
    logs: logger.getRawLogs(),
    result: resultPayload
  };
}
