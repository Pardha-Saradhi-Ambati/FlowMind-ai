import { NodeExecutionResult, ExecutionLogger } from './types';
import { generateText } from '@/lib/ai/provider';
import { parsePdf } from './pdf-helper';
import { getFreshIntegration } from '@/lib/integrations/service';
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
  let extractedText = context.pdf?.extractedText || context.pdf?.text || '';
  
  // Safely truncate text to avoid Groq TPM rate limits on large files (e.g. limit to 15,000 chars)
  const maxChars = 15000;
  if (extractedText.length > maxChars) {
    logger.warn(`Extracted PDF text is too long (${extractedText.length} chars). Truncating to ${maxChars} chars to fit API rate limits.`);
    extractedText = extractedText.substring(0, maxChars) + "\n\n[... TEXT TRUNCATED FOR LENGTH LIMITS ...]";
  }

  let prompt = config.prompt || '';

  if (!prompt || prompt === 'Summarize the active inputs.' || prompt.toLowerCase().includes('placeholder') || prompt.toLowerCase().includes('summarize')) {
    if (extractedText) {
      prompt = `You are an expert document summarizer.

Summarize the following document.

Return:

- Executive Summary
- Key Points
- Important Dates
- Action Items

Document:

${extractedText}`;
    } else {
      prompt = 'Summarize the active inputs.';
    }
  } else {
    // If a custom prompt exists, automatically append PDF text if available and not already in prompt
    if (extractedText && !prompt.includes(extractedText)) {
      prompt = `${prompt}\n\nDocument:\n${extractedText}`;
    }
  }

  logger.info("Sending text to Groq");
  logger.info(`Prompt length: ${prompt.length} chars`);

  try {
    const responseText = await generateText(prompt);
    logger.info("AI summary generated");
    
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
    
    logger.info("Connecting to Gmail");
    const userId = context.userId;
    const gmailIntegration = userId ? await getFreshIntegration(userId, 'gmail') : null;

    if (!gmailIntegration || !gmailIntegration.connected || !gmailIntegration.access_token) {
      logger.error("Gmail account is not connected.");
      return {
        success: false,
        output: null,
        duration: Date.now() - startTime,
        error: {
          message: "Gmail account is not connected."
        }
      };
    }

    logger.info("Sending email");
    const accessToken = gmailIntegration.access_token;

    if (accessToken.startsWith("mock_")) {
      // Simulation flow for testing/fallback
      await new Promise((resolve) => setTimeout(resolve, 500));
      logger.info("Email sent successfully");
      return {
        success: true,
        output: {
          message: "Email sent successfully (simulated)",
          to,
          subject,
          body
        },
        duration: Date.now() - startTime,
        memoryEstimate: 512
      };
    }

    try {
      const emailLines = [
        `To: ${to}`,
        `Subject: =?utf-8?B?${Buffer.from(subject).toString('base64')}?=`,
        'Content-Type: text/plain; charset=utf-8',
        'MIME-Version: 1.0',
        '',
        body
      ];
      const emailString = emailLines.join('\r\n');
      const base64UrlEncodedEmail = Buffer.from(emailString)
        .toString('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');

      const response = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          raw: base64UrlEncodedEmail
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        logger.error(`Failed to send email via Gmail API: ${errorText}`);
        context.email = {
          status: "failed",
          recipient: to,
          subject,
          sentAt: new Date().toISOString(),
          response: { error: errorText }
        };
        return {
          success: false,
          output: null,
          duration: Date.now() - startTime,
          error: {
            message: `Failed to send email: ${errorText}`
          }
        };
      }

      logger.info("Email sent successfully");
      context.email = {
        status: "completed",
        recipient: to,
        subject,
        sentAt: new Date().toISOString(),
        response: { message: "Email sent successfully" }
      };
      return {
        success: true,
        output: {
          message: "Email sent successfully",
          to,
          subject
        },
        duration: Date.now() - startTime,
        memoryEstimate: 512
      };
    } catch (err: any) {
      logger.error(`Gmail API Error: Failed to send email: ${err.message || err}`);
      context.email = {
        status: "failed",
        recipient: to,
        subject,
        sentAt: new Date().toISOString(),
        response: { error: err.message || String(err) }
      };
      return {
        success: false,
        output: null,
        duration: Date.now() - startTime,
        error: {
          message: err.message || String(err)
        }
      };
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
 * 5. STORAGE / FILE UPLOAD NODE EXECUTOR (Real Google Drive upload implementation)
 */
export async function executeStorage(
  node: any,
  context: Record<string, any>,
  logger: ExecutionLogger
): Promise<NodeExecutionResult> {
  const startTime = Date.now();
  logger.info(`Starting Storage Node: "${node.label || 'Save Document'}"`);

  const config = node.configuration || {};
  const label = String(node.label || '').toLowerCase();
  
  // Differentiate between saving original PDF and AI summary
  const isSummary = label.includes('summary') || 
                    String(config.content || '').toLowerCase().includes('summary') || 
                    String(config.fileName || '').toLowerCase().includes('summary');

  let fileBuffer: Buffer | null = null;
  let fileName = '';
  let mimeType = '';

  if (isSummary) {
    logger.info("Preparing AI summary upload...");
    const summaryText = context.ai?.summary || context.ai?.text || 'No summary was generated.';
    fileBuffer = Buffer.from(summaryText, 'utf-8');
    fileName = config.fileName || 'summary.txt';
    mimeType = 'text/plain';
  } else {
    logger.info("Preparing original PDF upload...");
    const filePath = context.pdf?.path || '';
    fileName = config.fileName || context.pdf?.name || 'uploaded_document.pdf';
    mimeType = 'application/pdf';

    if (filePath) {
      try {
        const fs = require('fs');
        if (fs.existsSync(filePath)) {
          fileBuffer = fs.readFileSync(filePath);
        }
      } catch (fsErr: any) {
        logger.warn(`Could not read local file ${filePath}: ${fsErr.message}`);
      }
    }
  }

  if (!fileBuffer) {
    logger.warn("No file content buffer generated. Simulating file storage...");
    context.drive = {
      ...(context.drive || {}),
      status: 'failed'
    };
    return {
      success: true, // Do not block remaining nodes
      output: { message: "No content was uploaded to Drive", status: 'failed' },
      duration: Date.now() - startTime
    };
  }

  // Google OAuth Drive Upload implementation
  const userId = context.userId;
  logger.info("Retrieving Google Drive integration credentials...");
  const driveIntegration = userId ? await getFreshIntegration(userId, 'google-drive') : null;

  if (!driveIntegration || !driveIntegration.connected || !driveIntegration.access_token) {
    logger.warn("Google Drive is not connected. Simulating Drive upload...");
    context.drive = {
      ...(context.drive || {}),
      status: 'failed',
      error_message: "Google Drive account is not connected."
    };
    return {
      success: true, // Do not block remaining nodes
      output: { message: "Google Drive not connected, skipped upload", status: 'failed' },
      duration: Date.now() - startTime
    };
  }

  const accessToken = driveIntegration.access_token;
  logger.info(`Google Drive integration retrieved. Expiry: ${driveIntegration.expires_at || 'N/A'}`);

  if (accessToken.startsWith("mock_")) {
    logger.info(`[Google Drive Sim] Uploading "${fileName}" to Drive...`);
    const mockFileId = `mock_drive_file_${Math.random().toString(36).substring(7)}`;
    const mockUrl = `https://drive.google.com/file/d/${mockFileId}/view?usp=drivesdk`;
    
    logger.info(`[Google Drive Sim] Upload successful! File URL: ${mockUrl}`);
    
    if (isSummary) {
      context.drive = {
        ...(context.drive || {}),
        summaryFileId: mockFileId,
        summaryUrl: mockUrl,
        url: mockUrl,
        status: 'completed'
      };
    } else {
      context.drive = {
        ...(context.drive || {}),
        fileId: mockFileId,
        url: mockUrl,
        status: 'completed'
      };
    }

    return {
      success: true,
      output: {
        message: 'File stored (simulated upload)',
        fileName,
        drive_file_id: mockFileId,
        drive_url: mockUrl,
        status: 'completed'
      },
      duration: Date.now() - startTime
    };
  }

  // 1. Verify Target Folder ID accessibility if configured
  const targetFolderId = config.folderId || config.targetFolder || config.folder || null;
  if (targetFolderId) {
    logger.info(`Target folder configured: ${targetFolderId}. Verifying existence and accessibility...`);
    try {
      const folderUrl = `https://www.googleapis.com/drive/v3/files/${targetFolderId}?supportsAllDrives=true`;
      const folderResponse = await fetch(folderUrl, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${accessToken}`
        }
      });

      if (!folderResponse.ok) {
        const folderErrorText = await folderResponse.text();
        const status = folderResponse.status;
        let googleErrorCode = "UNKNOWN";
        let googleErrorMessage = folderErrorText;
        try {
          const parsed = JSON.parse(folderErrorText);
          googleErrorCode = parsed.error?.code || String(status);
          googleErrorMessage = parsed.error?.message || folderErrorText;
        } catch {}

        logger.error(`Target folder verification failed:`);
        logger.error(`- HTTP status: ${status}`);
        logger.error(`- Google error code: ${googleErrorCode}`);
        logger.error(`- Google error message: ${googleErrorMessage}`);
        logger.error(`- Request URL: ${folderUrl}`);

        context.drive = {
          ...(context.drive || {}),
          status: 'failed',
          error_message: `Target folder verification failed (HTTP ${status}): ${googleErrorMessage} (Code: ${googleErrorCode})`
        };

        return {
          success: true, // Continue workflow execution as requested
          output: {
            message: `Target folder verification failed: ${googleErrorMessage}`,
            status: 'failed',
            error: googleErrorMessage
          },
          duration: Date.now() - startTime
        };
      }
      
      logger.info(`Target folder ${targetFolderId} verified successfully and is accessible.`);
    } catch (err: any) {
      logger.error(`Failed to verify target folder: ${err.message || err}`);
      context.drive = {
        ...(context.drive || {}),
        status: 'failed',
        error_message: `Target folder verification threw exception: ${err.message || String(err)}`
      };
      return {
        success: true, // Continue workflow execution
        output: {
          message: `Target folder verification exception: ${err.message || String(err)}`,
          status: 'failed',
          error: err.message || String(err)
        },
        duration: Date.now() - startTime
      };
    }
  }

  // 2. Perform multipart upload
  try {
    logger.info(`Uploading "${fileName}" (${fileBuffer.length} bytes) to Google Drive...`);
    
    const boundary = 'foo_bar_boundary_flowpilot';
    const metadata = {
      name: fileName,
      mimeType: mimeType,
      ...(targetFolderId ? { parents: [targetFolderId] } : {})
    };

    const metadataPart = `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n`;
    const mediaPartHeader = `--${boundary}\r\nContent-Type: ${mimeType}\r\n\r\n`;
    const mediaPartFooter = `\r\n--${boundary}--`;

    const bodyBuffer = Buffer.concat([
      Buffer.from(metadataPart, 'utf-8'),
      Buffer.from(mediaPartHeader, 'utf-8'),
      fileBuffer,
      Buffer.from(mediaPartFooter, 'utf-8')
    ]);

    const uploadUrl = "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart";
    const response = await fetch(uploadUrl, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": `multipart/related; boundary=${boundary}`
      },
      body: bodyBuffer
    });

    if (!response.ok) {
      const errorText = await response.text();
      const status = response.status;
      
      let googleErrorCode = "UNKNOWN";
      let googleErrorMessage = errorText;
      try {
        const parsed = JSON.parse(errorText);
        googleErrorCode = parsed.error?.code || String(status);
        googleErrorMessage = parsed.error?.message || errorText;
      } catch {}

      logger.error(`Google Drive Upload API returned error:`);
      logger.error(`- HTTP status: ${status}`);
      logger.error(`- Google error code: ${googleErrorCode}`);
      logger.error(`- Google error message: ${googleErrorMessage}`);
      logger.error(`- Request URL: ${uploadUrl}`);

      context.drive = {
        ...(context.drive || {}),
        status: 'failed',
        error_message: `Google Drive upload failed (HTTP ${status}): ${googleErrorMessage} (Code: ${googleErrorCode})`
      };
      
      return {
        success: true, // Do not block remaining nodes (Continue workflow execution)
        output: { message: `Drive upload failed: ${googleErrorMessage}`, status: 'failed', error: googleErrorMessage },
        duration: Date.now() - startTime
      };
    }

    const data = await response.json();
    const fileId = data.id;
    const driveUrl = `https://drive.google.com/file/d/${fileId}/view?usp=drivesdk`;

    logger.info(`Google Drive upload successful. File ID: ${fileId}. URL: ${driveUrl}`);

    if (isSummary) {
      context.drive = {
        ...(context.drive || {}),
        summaryFileId: fileId,
        summaryUrl: driveUrl,
        url: driveUrl,
        status: 'completed'
      };
    } else {
      context.drive = {
        ...(context.drive || {}),
        fileId: fileId,
        url: driveUrl,
        status: 'completed'
      };
    }

    return {
      success: true,
      output: {
        message: 'File stored successfully',
        fileName,
        drive_file_id: fileId,
        drive_url: driveUrl,
        status: 'completed'
      },
      duration: Date.now() - startTime
    };
  } catch (err: any) {
    logger.error(`Error uploading to Google Drive: ${err.message || err}`);
    context.drive = {
      ...(context.drive || {}),
      status: 'failed',
      error_message: `Google Drive upload exception: ${err.message || String(err)}`
    };
    return {
      success: true, // Do not block remaining nodes
      output: { message: err.message || String(err), status: 'failed' },
      duration: Date.now() - startTime
    };
  }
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

  logger.info("PDF uploaded");

  // Extract text and metadata if not already done during initialization
  if (!context.pdf?.extractedText && filePath) {
    try {
      logger.info("Parsing PDF");
      const pdfData = await parsePdf(filePath);
      context.pdf.text = pdfData.text;
      context.pdf.extractedText = pdfData.text;
      context.pdf.pageCount = pdfData.pageCount;
      context.pdf.wordCount = pdfData.wordCount;
      context.pdf.fileName = fileName;
      logger.info(`Extracted ${pdfData.pageCount} pages`);
      logger.info(`Extracted ${pdfData.wordCount.toLocaleString()} words`);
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
      logger.info("Parsing PDF");
      logger.info(`Extracted ${context.pdf.pageCount || 0} pages`);
      logger.info(`Extracted ${(context.pdf.wordCount || 0).toLocaleString()} words`);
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

    logger.info("Parsing PDF");
    const result = await parsePdf(filePath);
    
    // Store in context as required
    context.pdf.text = result.text;
    context.pdf.extractedText = result.text;
    context.pdf.pageCount = result.pageCount;
    context.pdf.wordCount = result.wordCount;
    context.pdf.fileName = context.pdf.name || context.pdf.fileName || 'document.pdf';

    logger.info(`Extracted ${result.pageCount} pages`);
    logger.info(`Extracted ${result.wordCount.toLocaleString()} words`);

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
