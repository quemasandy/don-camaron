import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus } from '@nestjs/common';
import { PricingError } from '@don-camaron/shared';
import type { Response } from 'express';

/** Convierte los errores de precios del paquete compartido en un 400 con un mensaje claro. */
@Catch(PricingError)
export class PricingExceptionFilter implements ExceptionFilter {
  catch(error: PricingError, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    res.status(HttpStatus.BAD_REQUEST).json({
      statusCode: HttpStatus.BAD_REQUEST,
      error: 'Bad Request',
      message: [error.message],
    });
  }
}
