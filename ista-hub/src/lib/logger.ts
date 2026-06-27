const LOG_LEVELS = { debug: 0, info: 1, warn: 2, error: 3 } as const;
type LogLevel = keyof typeof LOG_LEVELS;

const currentLevel: LogLevel =
  (process.env.NEXT_PUBLIC_LOG_LEVEL as LogLevel) ||
  (process.env.NODE_ENV === "production" ? "warn" : "debug");

function shouldLog(level: LogLevel): boolean {
  return LOG_LEVELS[level] >= LOG_LEVELS[currentLevel];
}

function logFn(level: LogLevel) {
  return (message: string, ...args: unknown[]) => {
    if (shouldLog(level)) {
      const fn = level === "error" ? console.error
        : level === "warn" ? console.warn
        : level === "info" ? console.info
        : console.debug;
      fn(`[ISTA-Hub]`, message, ...args);
    }
  };
}

export const logger = {
  debug: logFn("debug"),
  info: logFn("info"),
  warn: logFn("warn"),
  error: logFn("error"),
};

export function withContext(context: string) {
  return {
    debug: (message: string, ...args: unknown[]) =>
      logger.debug(`[${context}] ${message}`, ...args),
    info: (message: string, ...args: unknown[]) =>
      logger.info(`[${context}] ${message}`, ...args),
    warn: (message: string, ...args: unknown[]) =>
      logger.warn(`[${context}] ${message}`, ...args),
    error: (message: string, ...args: unknown[]) =>
      logger.error(`[${context}] ${message}`, ...args),
  };
}
