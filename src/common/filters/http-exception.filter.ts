import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { ClientResponse } from 'src/types/client-response.type';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);
  catch(exception: HttpException, host: ArgumentsHost) {
    this.logger.error('HTTP ERROR');

    const ctx = host.switchToHttp();
    const response: Response = ctx.getResponse();
    const statusCode = exception.getStatus();
    const exceptionResponse = exception.getResponse();
    let message: string | object = exception.message;

    if (
      typeof exceptionResponse === 'object' &&
      'message' in exceptionResponse
    ) {
      message = exceptionResponse.message as object;
    }

    console.log(exception.getResponse());

    console.log(typeof exceptionResponse);

    this.logger.error(exception.message);
    this.logger.error(exception.stack);

    const clientResponse: ClientResponse<null> = {
      isSuccess: false,
      message: message,
      statusCode: statusCode,
    };

    response.status(statusCode).json(clientResponse);
  }
}
