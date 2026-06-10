import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';
import { Observable, tap } from 'rxjs';
import type { Request, Response } from 'express';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(
    @InjectPinoLogger(LoggingInterceptor.name)
    private readonly logger: PinoLogger,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest<Request>();
    const res = context.switchToHttp().getResponse<Response>();
    const { method, url } = req;
    const userId: string | undefined = (req.user as any)?.id;
    const start = Date.now();

    return next.handle().pipe(
      tap({
        next: () => {
          this.logger.info(
            { method, url, userId, status: res.statusCode, ms: Date.now() - start },
            'solicitud completada',
          );
        },
        error: () => {
          // Los errores son registrados por HttpExceptionFilter.
        },
      }),
    );
  }
}
