import { Injectable, NestMiddleware, BadRequestException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class HorarioMiddleware implements NestMiddleware {
  private readonly HORARIO_APERTURA = '09:00';
  private readonly HORARIO_CIERRE = '22:00';

  use(req: Request, res: Response, next: NextFunction) {
    const { horaInicio, horaFin } = req.body;

    if (horaInicio && horaFin) {
      if (horaInicio < this.HORARIO_APERTURA || horaFin > this.HORARIO_CIERRE) {
        throw new BadRequestException('La operación está fuera del horario laboral.');
      }
    }
    next();
  }
}
