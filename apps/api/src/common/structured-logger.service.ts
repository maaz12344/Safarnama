import { Injectable, type LoggerService } from '@nestjs/common';

export interface StructuredLogPayload {
  level: 'debug' | 'info' | 'warn' | 'error';
  message: string;
  context?: string;
  requestId?: string;
  method?: string;
  path?: string;
  statusCode?: number;
  durationMs?: number;
}

@Injectable()
export class StructuredLoggerService implements LoggerService {
  log(message: unknown, context?: string) {
    this.emit('info', message, context);
  }

  error(message: unknown, trace?: string, context?: string) {
    this.emit('error', message, context, trace ? { trace } : undefined);
  }

  warn(message: unknown, context?: string) {
    this.emit('warn', message, context);
  }

  debug(message: unknown, context?: string) {
    this.emit('debug', message, context);
  }

  verbose(message: unknown, context?: string) {
    this.emit('debug', message, context);
  }

  logHttpRequest(entry: Omit<StructuredLogPayload, 'level' | 'message'>) {
    this.emit('info', 'http_request', 'HTTP', entry);
  }

  private emit(
    level: StructuredLogPayload['level'],
    message: unknown,
    context?: string,
    extra?: Record<string, unknown>,
  ) {
    const record = {
      timestamp: new Date().toISOString(),
      level,
      context: context ?? 'Application',
      message: typeof message === 'string' ? message : JSON.stringify(message),
      ...(extra ?? {}),
    };
    const serialized = JSON.stringify(record);
    if (level === 'error') {
      console.error(serialized);
    } else if (level === 'warn') {
      console.warn(serialized);
    } else {
      console.log(serialized);
    }
  }
}
