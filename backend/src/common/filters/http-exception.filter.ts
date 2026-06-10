import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AppException } from '../exceptions';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status = exception instanceof HttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    const isAppException = exception instanceof AppException;
    const isHttpException = exception instanceof HttpException;

    const body = isAppException
      ? {
          statusCode: status,
          code: exception.code,
          message: exception.message,
          ...(exception.details && { details: exception.details }),
          path: request.url,
          timestamp: new Date().toISOString(),
        }
      : {
          statusCode: status,
          code: HttpStatus[status] ?? 'UNKNOWN',
          message: isHttpException
            ? (exception.getResponse() as any)?.message ?? exception.message
            : 'Internal server error',
          path: request.url,
          timestamp: new Date().toISOString(),
        };

    if (status >= 500) {
      this.logger.error(
        `[${request.method}] ${request.url} → ${status} Error interno del servidor`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    } else {
      this.logger.warn(`[${request.method}] ${request.url} → ${status}: ${body.message}`);
    }

    response.status(status).json(body);
  }
}
