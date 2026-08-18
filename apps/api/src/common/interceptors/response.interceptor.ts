import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

interface ResponsePayload<T> {
  data: T;
  meta?: unknown;
}

@Injectable()
export class ResponseInterceptor
  implements NestInterceptor
{
  intercept(
    _context: ExecutionContext,
    next: CallHandler,
  ): Observable<unknown> {
    return next.handle().pipe(
      map((result: unknown) => {
        if (
          result &&
          typeof result === 'object' &&
          'data' in result
        ) {
          const payload =
            result as ResponsePayload<unknown>;

          return {
            success: true,
            data: payload.data,
            meta: payload.meta ?? null,
          };
        }

        return {
          success: true,
          data: result,
          meta: null,
        };
      }),
    );
  }
}
