import { HttpException, HttpStatus } from '@nestjs/common';

export class AppException extends HttpException {
  constructor(
    message: string,
    public readonly code: string,
    status: HttpStatus = HttpStatus.INTERNAL_SERVER_ERROR,
    public readonly details?: Record<string, any>,
  ) {
    super({ message, code, details }, status);
  }
}

export class NotFoundException extends AppException {
  constructor(resource: string, id?: string) {
    super(
      id ? `${resource} con id "${id}" no encontrado` : `${resource} no encontrado`,
      'NOT_FOUND',
      HttpStatus.NOT_FOUND,
      id ? { resource, id } : { resource },
    );
  }
}

export class ForbiddenException extends AppException {
  constructor(resource?: string) {
    super(
      resource ? `No tienes acceso a este ${resource}` : 'Acceso denegado',
      'FORBIDDEN',
      HttpStatus.FORBIDDEN,
    );
  }
}

export class ConflictException extends AppException {
  constructor(message: string, details?: Record<string, any>) {
    super(message, 'CONFLICT', HttpStatus.CONFLICT, details);
  }
}

export class ValidationException extends AppException {
  constructor(message: string, details?: Record<string, any>) {
    super(message, 'VALIDATION_ERROR', HttpStatus.BAD_REQUEST, details);
  }
}

export class UnauthorizedException extends AppException {
  constructor(message = 'No autorizado') {
    super(message, 'UNAUTHORIZED', HttpStatus.UNAUTHORIZED);
  }
}
