import { Logger } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

const logger = new Logger('HTTP');

export function requestLoggerMiddleware(req: Request, res: Response, next: NextFunction) {
  const { method, originalUrl } = req;
  const start = Date.now();

  // Logged the moment the request arrives — before any handler runs.
  logger.log(`--> ${method} ${originalUrl}`);

  // 'finish' fires once the response has actually been sent — this gives
  // us the real status code and duration. It fires whether the request
  // succeeded, errored, or was handled by a filter (like your
  // HttpExceptionFilter) — all of those still end in a response being sent.
  res.on('finish', () => {
    const { statusCode } = res;
    const duration = Date.now() - start;
    const message = `<-- ${method} ${originalUrl} ${statusCode} - ${duration}ms`;

    if (statusCode >= 500) {
      logger.error(message);
    } else if (statusCode >= 400) {
      logger.warn(message);
    } else {
      logger.log(message);
    }
  });

  next();
}
