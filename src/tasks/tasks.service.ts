import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Mesa } from '../mesas/entities/mesa.entity';
import { Reserva } from '../reservas/entities/reserva.entity';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(
    @InjectRepository(Mesa)
    private readonly mesaRepository: Repository<Mesa>,
    @InjectRepository(Reserva)
    private readonly reservaRepository: Repository<Reserva>,
  ) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async handleCronReservasInicio() {
    this.logger.debug('Verificando inicio de reservas...');
    
    const ahora = new Date();
    const fechaActual = ahora.toISOString().split('T')[0];
    const horaActual = ahora.toTimeString().slice(0, 5);

    const reservasQueInician = await this.reservaRepository.find({
      where: {
        fecha: fechaActual,
        horaInicio: horaActual,
        estado: 'confirmada', // o 'pendiente' si tambien aplica
      },
      relations: ['mesa'],
    });

    if (reservasQueInician.length > 0) {
      this.logger.log(`Encontradas ${reservasQueInician.length} reservas que inician ahora.`);
      for (const reserva of reservasQueInician) {
        if (reserva.mesa) {
          this.logger.log(`Cambiando estado de mesa ${reserva.mesa.id} a 'ocupada'.`);
          reserva.mesa.estado = 'ocupada';
          await this.mesaRepository.save(reserva.mesa);
        }
      }
    }
  }

  @Cron(CronExpression.EVERY_MINUTE)
  async handleCronReservasFin() {
    this.logger.debug('Verificando fin de reservas...');

    const ahora = new Date();
    const fechaActual = ahora.toISOString().split('T')[0];
    const horaActual = ahora.toTimeString().slice(0, 5);

    const reservasQueTerminan = await this.reservaRepository.find({
      where: {
        fecha: fechaActual,
        horaFin: horaActual,
        estado: 'confirmada', // o el estado que tenga cuando está activa
      },
      relations: ['mesa'],
    });

    if (reservasQueTerminan.length > 0) {
      this.logger.log(`Encontradas ${reservasQueTerminan.length} reservas que terminan ahora.`);
      for (const reserva of reservasQueTerminan) {
        if (reserva.mesa) {
          // Verificar si hay otra reserva que empiece justo ahora para la misma mesa
          const proximaReserva = await this.reservaRepository.findOne({
            where: {
              mesa: { id: reserva.mesa.id },
              fecha: fechaActual,
              horaInicio: horaActual,
              estado: 'confirmada',
            }
          });

          if (!proximaReserva) {
            this.logger.log(`Cambiando estado de mesa ${reserva.mesa.id} a 'disponible'.`);
            reserva.mesa.estado = 'disponible';
            await this.mesaRepository.save(reserva.mesa);
          } else {
            this.logger.log(`La mesa ${reserva.mesa.id} tiene una reserva consecutiva. No se cambia el estado.`);
          }
        }
      }
    }
  }
}