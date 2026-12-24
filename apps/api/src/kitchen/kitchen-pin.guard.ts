import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash, timingSafeEqual } from 'node:crypto';
import type { Request } from 'express';

const digest = (s: string) => createHash('sha256').update(s).digest();

/**
 * Protege el panel de cocina con un PIN que llega en el header x-kitchen-pin.
 * Es simple a propósito para el MVP; el siguiente paso son usuarios con contraseña o un proveedor de identidad.
 */
@Injectable()
export class KitchenPinGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    const given = req.header('x-kitchen-pin') ?? '';
    const expected = this.config.getOrThrow<string>('KITCHEN_PIN');
    // Comparar hashes de igual tamaño con timingSafeEqual evita filtrar el PIN por tiempos de respuesta.
    if (!timingSafeEqual(digest(given), digest(expected))) {
      throw new UnauthorizedException('PIN de cocina incorrecto.');
    }
    return true;
  }
}
