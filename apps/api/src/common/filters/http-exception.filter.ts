import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details: unknown;
  };
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const request = context.getRequest<Request>();
    const response = context.getResponse<Response>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse =
      exception instanceof HttpException
        ? exception.getResponse()
        : null;

    const message =
      typeof exceptionResponse === 'string'
        ? exceptionResponse
        : typeof exceptionResponse === 'object' &&
            exceptionResponse !== null &&
            'message' in exceptionResponse
          ? (exceptionResponse as { message: unknown }).message
          : 'Internal server error';

    const errorCode =
      typeof exceptionResponse === 'object' &&
      exceptionResponse !== null &&
      'code' in exceptionResponse
        ? String((exceptionResponse as { code: unknown }).code)
        : 'INTERNAL_SERVER_ERROR';

    const payload: ErrorResponse = {
      success: false,
      error: {
        code: errorCode,
        message: Array.isArray(message)
          ? message.join(', ')
          : String(message),
        details: null,
      },
    };

    if (status >= 500) {
      this.logger.error(
        {
          method: request.method,
          path: request.originalUrl,
          statusCode: status,
          error: exception,
        },
        'Unhandled server exception',
      );
    } else {
      this.logger.warn(
        {
          method: request.method,
          path: request.originalUrl,
          statusCode: status,
        },
        'HTTP request failed',
      );
    }

    response.status(status).json(payload);
  }
}
