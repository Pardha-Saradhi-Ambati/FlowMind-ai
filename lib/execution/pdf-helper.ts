import { readFile } from 'fs/promises';
import { PDFParse } from 'pdf-parse';
import * as path from 'path';
import { pathToFileURL } from 'url';

// Configure the worker path for pdfjs-dist
try {
  const workerPath = path.join(process.cwd(), 'node_modules', 'pdfjs-dist', 'legacy', 'build', 'pdf.worker.mjs');
  const workerUrl = pathToFileURL(workerPath).href;
  PDFParse.setWorker(workerUrl);
} catch (workerErr: any) {
  console.warn("Failed to set PDF worker source path dynamically:", workerErr);
}

export interface PdfParsedResult {
  text: string;
  pageCount: number;
  wordCount: number;
}

/**
 * Parses a local PDF file and extracts text, page count, and word count.
 */
export async function parsePdf(filePath: string): Promise<PdfParsedResult> {
  let buffer;
  try {
    buffer = await readFile(filePath);
  } catch (err: any) {
    throw new Error(`Failed to read PDF file from disk: ${err.message}`);
  }

  // Initialize v2 pdf-parse parser
  const parser = new PDFParse({ data: buffer });
  
  try {
    const textResult = await parser.getText();
    const infoResult = await parser.getInfo();
    
    const text = textResult.text || '';
    const pageCount = infoResult.total || 0;
    
    // Count words cleanly
    const words = text.trim().split(/\s+/).filter(w => w.length > 0);
    const wordCount = words.length;
    
    return {
      text,
      pageCount,
      wordCount
    };
  } catch (parseErr: any) {
    throw new Error(`PDF parse operation failed: ${parseErr.message || parseErr}`);
  } finally {
    try {
      await parser.destroy();
    } catch (destroyErr) {
      console.warn("Unable to destroy PDFParse instance:", destroyErr);
    }
  }
}
