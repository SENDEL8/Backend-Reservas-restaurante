import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Reserva } from './entities/reserva.entity';

// Note: The @EntityRepository decorator is deprecated.
// Custom repository logic is now typically handled in services or
// by extending the repository in the module definition.
// For clarity and to follow the user's request, we'll define the methods here
// and inject the standard repository into the service, calling these methods from there.

@Injectable()
export class ReservasRepository extends Repository<Reserva> {
  
  public async verificarDisponibilidad(fecha: string, horaInicio: string, horaFin: string, mesaId: number, reservaIdToExclude?: number): Promise<boolean> {
    const query = this.createQueryBuilder('reserva')
      .where('reserva.mesa.id = :mesaId', { mesaId })
      .andWhere('reserva.fecha = :fecha', { fecha })
      .andWhere('reserva.estado NOT IN (:...estados)', { estados: ['cancelada', 'completada'] })
      .andWhere(
        '(reserva.horaInicio < :horaFin AND reserva.horaFin > :horaInicio)',
        { horaInicio, horaFin }
      );

    if (reservaIdToExclude) {
      query.andWhere('reserva.id != :reservaIdToExclude', { reservaIdToExclude });
    }

    const count = await query.getCount();
    return count === 0; // Returns true if no overlapping reservations are found
  }
}
