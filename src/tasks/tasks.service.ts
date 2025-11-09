import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Mesa } from '../mesas/entities/mesa.entity';
import { Reserva } from '../reservas/entities/reserva.entity';
import { EventsGateway } from '../events/events.gateway';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(
    @InjectRepository(Mesa)
    private readonly mesaRepository: Repository<Mesa>,
    @InjectRepository(Reserva)
    private readonly reservaRepository: Repository<Reserva>,
    private readonly eventsGateway: EventsGateway,
  ) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async handleCronReservasInicio() {
    const ahora = new Date();
    const fechaActual = ahora.toISOString().split('T')[0];
    const horaActual = ahora.toTimeString().slice(0, 5);
    this.logger.debug(`[Inicio] Verificando reservas para ${fechaActual} a las ${horaActual}...`);
    
    const reservasQueInician = await this.reservaRepository.find({
      where: {
        fecha: fechaActual,
        horaInicio: horaActual,
        estado: 'confirmada',
      },
      relations: ['mesa'],
    });

    if (reservasQueInician.length > 0) {
      this.logger.log(`[Inicio] Encontradas ${reservasQueInician.length} reservas que inician ahora.`);
      for (const reserva of reservasQueInician) {
        this.logger.log(`[Inicio] Procesando reserva ${reserva.id} (Mesa ${reserva.mesa?.numero}) - de 'confirmada' a 'en_curso'.`);
        if (reserva.mesa) {
          // Update reservation status to en_curso
          reserva.estado = 'en_curso';
          await this.reservaRepository.save(reserva);
          this.eventsGateway.sendUpdate('reservas_updated');

          // Update mesa status to ocupada
          this.logger.log(`[Inicio] Cambiando estado de mesa ${reserva.mesa.id} a 'ocupada'.`);
          reserva.mesa.estado = 'ocupada';
          await this.mesaRepository.save(reserva.mesa);
          this.eventsGateway.sendUpdate('mesas_updated');
        }
      }
    } else {
      this.logger.debug(`[Inicio] No se encontraron reservas 'confirmada' que inicien a las ${horaActual}.`);
    }
  }

  @Cron(CronExpression.EVERY_MINUTE)
  async handleCronReservasFin() {
    const ahora = new Date();
    const fechaActual = ahora.toISOString().split('T')[0];
    const horaActual = ahora.toTimeString().slice(0, 5);
    this.logger.debug(`[Fin] Verificando fin de reservas para ${fechaActual} a las ${horaActual}...`);

    const reservasQueTerminan = await this.reservaRepository.find({
      where: {
        fecha: fechaActual,
        horaFin: horaActual,
        estado: 'en_curso',
      },
      relations: ['mesa'],
    });

    if (reservasQueTerminan.length > 0) {
      this.logger.log(`[Fin] Encontradas ${reservasQueTerminan.length} reservas que terminan ahora.`);
      for (const reserva of reservasQueTerminan) {
        this.logger.log(`[Fin] Procesando reserva ${reserva.id} (Mesa ${reserva.mesa?.numero}) - de 'en_curso' a 'completada'.`);
        if (reserva.mesa) {
          // Update reservation status to completada
          reserva.estado = 'completada';
          await this.reservaRepository.save(reserva);
          this.eventsGateway.sendUpdate('reservas_updated');

          // Check for back-to-back reservation
          const proximaReserva = await this.reservaRepository.findOne({
            where: {
              mesa: { id: reserva.mesa.id },
              fecha: fechaActual,
              horaInicio: horaActual,
              estado: 'confirmada', // Check for a confirmed reservation starting now
            }
          });

          if (!proximaReserva) {
            this.logger.log(`[Fin] Cambiando estado de mesa ${reserva.mesa.id} a 'disponible'.`);
            reserva.mesa.estado = 'disponible';
            await this.mesaRepository.save(reserva.mesa);
            this.eventsGateway.sendUpdate('mesas_updated');
          } else {
            this.logger.log(`[Fin] La mesa ${reserva.mesa.id} tiene una reserva consecutiva. No se cambia el estado a disponible.`);
          }
        }
      }
    } else {
      this.logger.debug(`[Fin] No se encontraron reservas 'en_curso' que terminen a las ${horaActual}.`);
    }
  }
}