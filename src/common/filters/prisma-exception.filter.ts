import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';
import { Response } from 'express';

@Catch(PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(PrismaExceptionFilter.name);
  catch(exception: PrismaClientKnownRequestError, host: ArgumentsHost) {
    this.logger.error(`Prisma Error | ${exception.code}`);

    const response: Response = host.switchToHttp().getResponse();
    const errorCode = exception.code;
    let statusCode = HttpStatus.BAD_REQUEST;
    let message;

    if (errorCode === 'P2002') {
      message =
        'Cannot proceed your request. Reason : User already have this data.';
      statusCode = HttpStatus.CONFLICT;

      if (exception.meta?.modelName === 'ProjectInvitation') {
        message =
          'Cannot proceed your request. Reason : User already got invited.';
        statusCode = HttpStatus.BAD_REQUEST;
      }
    }

    response.status(statusCode).json({
      isSuccess: false,
      message: message
        ? message
        : 'Something went wrong with our prisma client.',
      statusCode,
    });
  }
}
