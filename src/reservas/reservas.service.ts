import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reserva } from './entities/reserva.entity';
import { CreateReservaDto } from './dto/create-reserva.dto';
import { UpdateReservaDto } from './dto/update-reserva.dto';
import { Mesa } from '../mesas/entities/mesa.entity';
import { Cliente } from '../clientes/entities/cliente.entity';
import { EventsGateway } from '../events/events.gateway';

@Injectable()
export class ReservasService {
  private readonly HORARIO_APERTURA = '09:00';
  private readonly HORARIO_CIERRE = '22:00';

  constructor(
    @InjectRepository(Reserva)
    private readonly reservaRepository: Repository<Reserva>,
    @InjectRepository(Mesa)
    private readonly mesaRepository: Repository<Mesa>,
    @InjectRepository(Cliente)
    private readonly clienteRepository: Repository<Cliente>,
    private readonly eventsGateway: EventsGateway,
  ) {}

  private async verificarDisponibilidad(fecha: string, horaInicio: string, horaFin: string, mesaId: number, reservaIdToExclude?: number): Promise<boolean> {
    const query = this.reservaRepository.createQueryBuilder('reserva')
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

  async create(createReservaDto: CreateReservaDto): Promise<Reserva> {
    const { clienteId, mesaId, fecha, horaInicio, horaFin, personas } = createReservaDto;

    const cliente = await this.clienteRepository.findOne({ where: { id: clienteId } });
    if (!cliente) throw new NotFoundException(`Cliente con ID ${clienteId} no encontrado`);

    const mesa = await this.mesaRepository.findOne({ where: { id: mesaId } });
    if (!mesa) throw new NotFoundException(`Mesa con ID ${mesaId} no encontrada`);

    if (personas > mesa.capacidad) {
      throw new BadRequestException(`La mesa solo tiene capacidad para ${mesa.capacidad} personas.`);
    }

    const isDisponible = await this.verificarDisponibilidad(fecha, horaInicio, horaFin, mesaId);
    if (!isDisponible) {
      throw new BadRequestException('La mesa ya está reservada en ese horario.');
    }

    const nuevaReserva = this.reservaRepository.create({
      ...createReservaDto,
      cliente,
      mesa,
    });

    const savedReserva = await this.reservaRepository.save(nuevaReserva);
    this.eventsGateway.sendUpdate('reservas_updated');
    return savedReserva;
  }

  async findAll(): Promise<Reserva[]> {
    return this.reservaRepository.find();
  }

  async findOne(id: number): Promise<Reserva> {
    const reserva = await this.reservaRepository.findOne({ where: { id } });
    if (!reserva) {
      throw new NotFoundException(`Reserva con ID ${id} no encontrada`);
    }
    return reserva;
  }

  async findDisponibilidad(fecha: string, hora: string, personas: number): Promise<Mesa[]> {
    const subQuery = this.reservaRepository.createQueryBuilder('reserva')
      .select('reserva.mesa.id')
      .where('reserva.fecha = :fecha', { fecha })
      .andWhere(':hora BETWEEN reserva.horaInicio AND reserva.horaFin', { hora })
      .andWhere("reserva.estado NOT IN ('cancelada', 'completada')");

    return this.mesaRepository.createQueryBuilder('mesa')
      .where('mesa.capacidad >= :personas', { personas })
      .andWhere(`mesa.id NOT IN (${subQuery.getQuery()})`)
      .setParameters(subQuery.getParameters())
      .getMany();
  }

  async findReservasDelDia(): Promise<Reserva[]> {
    const hoy = new Date().toISOString().split('T')[0];
    return this.reservaRepository.find({ where: { fecha: hoy } });
  }

  async update(id: number, updateReservaDto: UpdateReservaDto): Promise<Reserva> {
    const reserva = await this.findOne(id);
    this.reservaRepository.merge(reserva, updateReservaDto);
    const updatedReserva = await this.reservaRepository.save(reserva);
    this.eventsGateway.sendUpdate('reservas_updated');
    return updatedReserva;
  }

  async confirmarReserva(id: number): Promise<Reserva> {
    const reserva = await this.findOne(id);
    if (reserva.estado === 'pendiente') {
      reserva.estado = 'confirmada';
      const confirmedReserva = await this.reservaRepository.save(reserva);
      this.eventsGateway.sendUpdate('reservas_updated');
      return confirmedReserva;
    }
    throw new BadRequestException('Solo se pueden confirmar reservas pendientes.');
  }

  async cancelarReserva(id: number): Promise<Reserva> {
    const reserva = await this.findOne(id);
    if (reserva.estado === 'completada' || reserva.estado === 'cancelada') {
      throw new BadRequestException('No se puede cancelar una reserva ya finalizada o cancelada.');
    }
    reserva.estado = 'cancelada';
    const cancelledReserva = await this.reservaRepository.save(reserva);
    this.eventsGateway.sendUpdate('reservas_updated');
    return cancelledReserva;
  }

  async remove(id: number): Promise<void> {
    const result = await this.reservaRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Reserva con ID ${id} no encontrada`);
    }
    this.eventsGateway.sendUpdate('reservas_updated');
  }
}
