export class ExecutionLogger {
  private logs: string[] = [];

  info(msg: string) {
    const timestamp = new Date().toISOString().split('T')[1].slice(0, -1);
    this.logs.push(`[${timestamp}] INFO: ${msg}`);
  }

  warn(msg: string) {
    const timestamp = new Date().toISOString().split('T')[1].slice(0, -1);
    this.logs.push(`[${timestamp}] WARN: ${msg}`);
  }

  error(msg: string) {
    const timestamp = new Date().toISOString().split('T')[1].slice(0, -1);
    this.logs.push(`[${timestamp}] ERROR: ${msg}`);
  }

  getLogs(): string[] {
    return this.logs;
  }
}
