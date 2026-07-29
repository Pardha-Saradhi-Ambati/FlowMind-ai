import { ExecutionLogger, LogEntry } from './types';

export class StructuredLogger implements ExecutionLogger {
  private logs: LogEntry[] = [];

  private log(level: 'info' | 'warn' | 'error', msg: string) {
    const timestamp = new Date().toISOString();
    this.logs.push({ timestamp, level, message: msg });
    console.log(`[${level.toUpperCase()}] ${msg}`);
  }

  info(msg: string) {
    this.log('info', msg);
  }

  warn(msg: string) {
    this.log('warn', msg);
  }

  error(msg: string) {
    this.log('error', msg);
  }

  getLogs(): LogEntry[] {
    return this.logs;
  }

  getRawLogs(): string[] {
    return this.logs.map((log) => {
      // Returns a deterministic "HH:MM:SS LEVEL: Message" log format for frontend console display
      const time = new Date(log.timestamp).toLocaleTimeString("en-US", { hour12: false });
      return `${time} ${log.level.toUpperCase()}: ${log.message}`;
    });
  }
}
