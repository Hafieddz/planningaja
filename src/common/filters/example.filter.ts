import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';

import type { Request, Response } from 'express';
import { ClientResponse } from 'src/types/client-response.type';

// This will handle unexpected error.

@Catch()
export class ExampleFilter implements ExceptionFilter {
  private readonly logger = new Logger(ExampleFilter.name);
  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost) {
    this.logger.error('UKNOWN ERROR');

    const ctx = host.switchToHttp();
    const response: Response = ctx.getResponse();
    const status = HttpStatus.INTERNAL_SERVER_ERROR;

    if (exception instanceof Error) {
      this.logger.error('Stack' + exception.stack);
      this.logger.error('Error Message' + exception.message);
    }

    // this.logger.error('Error Status Code : ' + status);
    // this.logger.error('Unexpected Error, Stack : ' + exception.stack);
    // this.logger.error(exception.message);

    let clientResponse: ClientResponse<unknown> = {
      isSuccess: false,
      statusCode: status,
      message: 'Internal Server Error',
    };

    if (process.env.NODE_ENV === 'development') {
      clientResponse.data =
        exception instanceof Error ? exception.message : String(exception);
    }

    response.status(status).json(clientResponse);
  }
}
