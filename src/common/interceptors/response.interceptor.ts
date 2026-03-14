import {
  BadRequestException,
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import type { Response, Request } from 'express';

import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { ClientResponse } from 'src/types/client-response.type';
import { GenerateResponseMessage } from 'src/utils/generateResponseMessage';

// This interceptor only responsible for returning a response to the client

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<
  T,
  ClientResponse<T>
> {
  private readonly logger = new Logger(ResponseInterceptor.name);
  private generateMessage = new GenerateResponseMessage();
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ClientResponse<T>> {
    const response: Response = context.switchToHttp().getResponse();
    const request: Request = context.switchToHttp().getRequest();
    const now = Date.now();

    let statusCode = response.statusCode;
    const method = request.method;

    return next.handle().pipe(
      map((val): ClientResponse<T> => {
        if (!val) {
          throw new BadRequestException('Controller return undefined value');
        }

        let message: string =
          this.generateMessage.generateResponseMessage(method);

        if (val === null || val.length === 0) {
          message = 'Data fetched successfully, but there is no data.';
        }

        return {
          statusCode,
          isSuccess: true,
          message,
          data: val,
        };
      }),

      tap(() => {
        this.logger.log(`Request takes ${Date.now() - now}ms to completed `);
      }),
    );
  }
}
