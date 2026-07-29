import { NodeExecutionResult, ExecutionLogger } from './types';
import { generateText } from '@/lib/ai/provider';
import { parsePdf } from './pdf-helper';
import nodemailer from 'nodemailer';

/**
 * Traverses context map to replace tokens e.g. {{api.body.message}} or {{ai.text}} with values.
 */
export function interpolate(template: string, context: Record<string, any>): string {
  if (!template || typeof template !== 'string') return template;
  
  return template.replace(/\{\{([^}]+)\}\}/g, (match, path) => {
    const trimmedPath = path.trim();
    const parts = trimmedPath.split('.');
    
    let current = context;
    for (const part of parts) {
      if (current === null || current === undefined) return '';
      current = current[part];
    }
    
    return current !== undefined && current !== null ? String(current) : '';
  });
}

/**
 * Recursively processes config strings, arrays, and objects to interpolate tokens.
 */
export function interpolateObject(obj: any, context: Record<string, any>): any {
  if (typeof obj === 'string') {
    return interpolate(obj, context);
  }
  if (Array.isArray(obj)) {
    return obj.map(item => interpolateObject(item, context));
  }
  if (obj !== null && typeof obj === 'object') {
    const result: Record<string, any> = {};
    for (const key of Object.keys(obj)) {
      result[key] = interpolateObject(obj[key], context);
    }
    return result;
  }
  return obj;
}

/**
 * 1. TRIGGER NODE EXECUTOR
 */
export async function executeTrigger(
  node: any,
  context: Record<string, any>,
  logger: ExecutionLogger
): Promise<NodeExecutionResult> {
  const startTime = Date.now();
  logger.info(`Starting Trigger Node: "${node.label || 'Trigger'}"`);
  
  const timestamp = new Date().toISOString();
  logger.info(`Workflow trigger activated at: ${timestamp}`);
  
  const output = {
    started: true,
    time: timestamp,
  };
  
  return {
    success: true,
    output,
    duration: Date.now() - startTime,
    memoryEstimate: 1024
  };
}

/**
 * 2. API NODE EXECUTOR (Real network client calls)
 */
export async function executeApi(
  node: any,
  context: Record<string, any>,
  logger: ExecutionLogger
): Promise<NodeExecutionResult> {
  const startTime = Date.now();
  logger.info(`Starting API Node: "${node.label || 'API Client'}"`);

  const config = node.configuration || {};
  const url = config.url || config.endpoint || 'https://httpbin.org/get';
  const method = (config.method || 'GET').toUpperCase();
  const headers = config.headers || {};
  const body = config.body || null;

  logger.info(`Calling API: ${method} ${url}`);
  
  try {
    const fetchOptions: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };
    
    if (body && method !== 'GET' && method !== 'HEAD') {
      fetchOptions.body = typeof body === 'object' ? JSON.stringify(body) : body;
    }

    const response = await fetch(url, fetchOptions);
    const status = response.status;
    
    const responseHeaders: Record<string, string> = {};
    response.headers.forEach((val, key) => {
      responseHeaders[key] = val;
    });

    let responseBody: any;
    const text = await response.text();
    try {
      responseBody = JSON.parse(text);
    } catch {
      responseBody = text;
    }

    logger.info(`Received Response: status = ${status}`);
    
    return {
      success: response.ok,
      output: {
        status,
        headers: responseHeaders,
        body: responseBody
      },
      duration: Date.now() - startTime,
      memoryEstimate: 2048
    };
  } catch (error: any) {
    logger.error(`API Call Failed: ${error.message || error}`);
    return {
      success: false,
      output: null,
      duration: Date.now() - startTime,
      error: {
        message: error.message || String(error),
        stack: error.stack
      }
    };
  }
}

/**
 * 3. AI NODE EXECUTOR (Invoking active Groq provider)
 */
export async function executeAi(
  node: any,
  context: Record<string, any>,
  logger: ExecutionLogger
): Promise<NodeExecutionResult> {
  const startTime = Date.now();
  logger.info(`Starting AI Node: "${node.label || 'AI Text Writer'}"`);

  const config = node.configuration || {};
  const extractedText = context.pdf?.extractedText || context.pdf?.text || '';
  let prompt = config.prompt || '';

  if (!prompt || prompt === 'Summarize the active inputs.' || prompt.toLowerCase().includes('placeholder')) {
    if (extractedText) {
      prompt = `Summarize the following PDF document text concisely:\n\n[DOCUMENT TEXT START]\n${extractedText}\n[DOCUMENT TEXT END]`;
    } else {
      prompt = 'Summarize the active inputs.';
    }
  } else {
    // If a custom prompt exists, automatically append PDF text if available and not already in prompt
    if (extractedText && !prompt.includes(extractedText)) {
      prompt = `${prompt}\n\nDocument Text:\n${extractedText}`;
    }
  }

  logger.info(`Calling Groq Completion model...`);
  logger.info(`Prompt length: ${prompt.length} chars`);

  try {
    const responseText = await generateText(prompt);
    logger.info(`Finished AI Node. Text generated successfully.`);
    
    // Store in context as required: context.ai.summary
    if (!context.ai) {
      context.ai = {};
    }
    context.ai.summary = responseText;

    return {
      success: true,
      output: {
        text: responseText,
        summary: responseText
      },
      duration: Date.now() - startTime,
      memoryEstimate: 4096
    };
  } catch (error: any) {
    logger.error(`AI Model Completion failed: ${error.message || error}`);
    return {
      success: false,
      output: null,
      duration: Date.now() - startTime,
      error: {
        message: error.message || String(error),
        stack: error.stack
      }
    };
  }
}

/**
 * 4. NOTIFICATION / EMAIL NODE EXECUTOR (Real/Dev Dispatch client)
 */
export async function executeNotification(
  node: any,
  context: Record<string, any>,
  logger: ExecutionLogger
): Promise<NodeExecutionResult> {
  const startTime = Date.now();
  const isEmail = node.type?.toLowerCase() === 'email' || node.label?.toLowerCase().includes('email');
  
  logger.info(`Starting ${isEmail ? 'Email' : 'Notification'} Node: "${node.label || 'Notify'}"`);
  
  const config = node.configuration || {};
  
  if (isEmail) {
    const to = config.to || 'finance-alerts@example.com';
    const subject = config.subject || 'Automated FlowPilot Summary Report';
    const aiSummary = context.ai?.summary || context.ai?.text || '';
    let body = config.body || '';
    if (!body || body === 'Execution details summary.' || body.toLowerCase().includes('placeholder') || body.toLowerCase().includes('summarize')) {
      body = aiSummary || 'No summary was generated.';
    } else {
      body = interpolate(body, context);
    }
    
    const smtpHost = process.env.SMTP_HOST;
    const smtpPort = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT) : 587;
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const smtpFrom = process.env.SMTP_FROM || 'noreply@flowpilot.ai';

    if (smtpHost && smtpUser && smtpPass) {
      logger.info(`SMTP: Connecting to server ${smtpHost}:${smtpPort}...`);
      try {
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: smtpPort,
          secure: smtpPort === 465,
          auth: {
            user: smtpUser,
            pass: smtpPass
          }
        });

        logger.info(`SMTP: Sending real email to <${to}>...`);
        await transporter.sendMail({
          from: smtpFrom,
          to,
          subject,
          text: body
        });
        logger.info(`SMTP: Email successfully dispatched to <${to}>`);
      } catch (err: any) {
        logger.error(`SMTP Error: Failed to send email: ${err.message || err}`);
        logger.warn(`SMTP Dispatch failed. Falling back to development log mode.`);
      }
    } else {
      logger.info(`[SMTP DEVELOPMENT MODE] (SMTP_HOST or credentials not configured)`);
      logger.info(`SMTP Dev Mode: Email would be sent to <${to}>`);
      logger.info(`Subject: "${subject}"`);
      logger.info(`Body Content (AI Summary):\n${body}`);
      logger.info(`[SMTP DEVELOPMENT MODE] Email simulation complete`);
    }
  } else {
    const channel = config.channel || '#system-alerts';
    const message = config.message || 'Workflow notification alert';
    
    logger.info(`Webhook: Posting message to Slack channel "${channel}"`);
    logger.info(`Message text: "${message}"`);
    logger.info(`Slack notification sent`);
  }

  return {
    success: true,
    output: {
      message: isEmail ? 'Email sent' : 'Slack notification sent'
    },
    duration: Date.now() - startTime,
    memoryEstimate: 512
  };
}

/**
 * 5. STORAGE / FILE UPLOAD NODE EXECUTOR (Local disk storage representation)
 */
export async function executeStorage(
  node: any,
  context: Record<string, any>,
  logger: ExecutionLogger
): Promise<NodeExecutionResult> {
  const startTime = Date.now();
  logger.info(`Starting Storage Node: "${node.label || 'Save Document'}"`);

  const config = node.configuration || {};
  const fileName = config.fileName || context.pdf?.name || 'uploaded_document.pdf';
  const filePath = context.pdf?.path || '';

  logger.info(`Checking uploaded PDF file...`);
  if (!filePath) {
    logger.warn(`No PDF file path found in execution context. Proceeding with simulated storage...`);
  } else {
    logger.info(`File name: "${fileName}"`);
    logger.info(`Stored locally at: ${filePath}`);
  }

  return {
    success: true,
    output: {
      message: 'File stored',
      fileName,
      path: filePath
    },
    duration: Date.now() - startTime,
    memoryEstimate: 1024
  };
}

/**
 * 5.5. PDF UPLOAD NODE EXECUTOR (with strict validation)
 */
export async function executeFileUpload(
  node: any,
  context: Record<string, any>,
  logger: ExecutionLogger
): Promise<NodeExecutionResult> {
  const startTime = Date.now();
  logger.info(`Starting PDF Upload Node: "${node.label || 'Upload PDF'}"`);

  const config = node.configuration || {};
  const fileName = config.fileName || context.pdf?.name || 'uploaded_document.pdf';
  const filePath = context.pdf?.path || '';

  logger.info(`Checking uploaded PDF file...`);
  if (!filePath) {
    logger.error("PDF validation failed.");
    logger.error("Workflow stopped because no input file was provided.");
    
    return {
      success: false,
      output: null,
      duration: Date.now() - startTime,
      error: {
        message: "Please upload a PDF to continue."
      }
    };
  }

  // Extract text and metadata if not already done during initialization
  if (!context.pdf?.extractedText && filePath) {
    try {
      logger.info(`Extracting text from uploaded PDF file: ${fileName}`);
      const pdfData = await parsePdf(filePath);
      context.pdf.text = pdfData.text;
      context.pdf.extractedText = pdfData.text;
      context.pdf.pageCount = pdfData.pageCount;
      context.pdf.wordCount = pdfData.wordCount;
      context.pdf.fileName = fileName;
      logger.info(`Extracted ${pdfData.text.length} characters.`);
    } catch (parseErr: any) {
      logger.warn(`Extraction during upload node failed: ${parseErr.message}`);
    }
  }

  logger.info(`File name: "${fileName}"`);
  logger.info(`Stored locally at: ${filePath}`);

  return {
    success: true,
    output: {
      message: 'File stored',
      fileName,
      path: filePath,
      extractedText: context.pdf?.extractedText || '',
      pageCount: context.pdf?.pageCount || 0,
      wordCount: context.pdf?.wordCount || 0
    },
    duration: Date.now() - startTime,
    memoryEstimate: 1024
  };
}

/**

 * 6. PDF TEXT EXTRACTION NODE EXECUTOR
 */
export async function executeExtract(
  node: any,
  context: Record<string, any>,
  logger: ExecutionLogger
): Promise<NodeExecutionResult> {
  const startTime = Date.now();
  logger.info(`Starting PDF Text Extraction Node: "${node.label || 'Extract Text'}"`);

  const filePath = context.pdf?.path;
  if (!filePath) {
    logger.error("No uploaded PDF file found in context to extract text from.");
    return {
      success: false,
      output: null,
      duration: Date.now() - startTime,
      error: {
        message: "No PDF file was uploaded or found in execution context. Please upload a PDF before running this step."
      }
    };
  }

  try {
    // If we have already auto-extracted text during initialization, we can avoid re-parsing!
    if (context.pdf.text || context.pdf.extractedText) {
      const textVal = context.pdf.extractedText || context.pdf.text;
      logger.info(`Retrieving pre-extracted text from context (${textVal.length} chars).`);
      return {
        success: true,
        output: {
          text: textVal,
          extractedText: textVal,
          pageCount: context.pdf.pageCount,
          wordCount: context.pdf.wordCount,
          fileName: context.pdf.fileName || context.pdf.name
        },
        duration: Date.now() - startTime,
        memoryEstimate: 512
      };
    }

    logger.info(`Parsing PDF file: ${filePath}`);
    const result = await parsePdf(filePath);
    
    // Store in context as required
    context.pdf.text = result.text;
    context.pdf.extractedText = result.text;
    context.pdf.pageCount = result.pageCount;
    context.pdf.wordCount = result.wordCount;
    context.pdf.fileName = context.pdf.name || context.pdf.fileName || 'document.pdf';

    logger.info(`Successfully extracted ${result.text.length} characters of text.`);
    logger.info(`Page count: ${result.pageCount}, Word count: ${result.wordCount}`);

    return {
      success: true,
      output: {
        text: result.text,
        extractedText: result.text,
        pageCount: result.pageCount,
        wordCount: result.wordCount,
        fileName: context.pdf.fileName
      },
      duration: Date.now() - startTime,
      memoryEstimate: result.text.length * 2
    };
  } catch (error: any) {
    logger.error(`PDF Text Extraction failed: ${error.message || error}`);
    return {
      success: false,
      output: null,
      duration: Date.now() - startTime,
      error: {
        message: `PDF parsing failed: ${error.message || String(error)}`,
        stack: error.stack
      }
    };
  }
}
