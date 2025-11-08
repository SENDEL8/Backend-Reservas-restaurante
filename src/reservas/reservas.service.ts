import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reserva } from './entities/reserva.entity';
import { CreateReservaDto } from './dto/create-reserva.dto';
import { UpdateReservaDto } from './dto/update-reserva.dto';
import { Mesa } from '../mesas/entities/mesa.entity';
import { Cliente } from '../clientes/entities/cliente.entity';
import { ReservasRepository } from './reservas.repository';

@Injectable()
export class ReservasService {
  private readonly HORARIO_APERTURA = '09:00';
  private readonly HORARIO_CIERRE = '22:00';

  constructor(
    private readonly reservasRepository: ReservasRepository,
    @InjectRepository(Mesa)
    private readonly mesaRepository: Repository<Mesa>,
    @InjectRepository(Cliente)
    private readonly clienteRepository: Repository<Cliente>,
  ) {}

  async create(createReservaDto: CreateReservaDto): Promise<Reserva> {
    const { clienteId, mesaId, fecha, horaInicio, horaFin, personas } = createReservaDto;

    const cliente = await this.clienteRepository.findOne({ where: { id: clienteId } });
    if (!cliente) throw new NotFoundException(`Cliente con ID ${clienteId} no encontrado`);

    const mesa = await this.mesaRepository.findOne({ where: { id: mesaId } });
    if (!mesa) throw new NotFoundException(`Mesa con ID ${mesaId} no encontrada`);

    if (personas > mesa.capacidad) {
      throw new BadRequestException(`La mesa solo tiene capacidad para ${mesa.capacidad} personas.`);
    }

    const isDisponible = await this.reservasRepository.verificarDisponibilidad(fecha, horaInicio, horaFin, mesaId);
    if (!isDisponible) {
      throw new BadRequestException('La mesa ya está reservada en ese horario.');
    }

    const nuevaReserva = this.reservasRepository.create({
      ...createReservaDto,
      cliente,
      mesa,
    });

    return this.reservasRepository.save(nuevaReserva);
  }

  async findAll(): Promise<Reserva[]> {
    return this.reservasRepository.find();
  }

  async findOne(id: number): Promise<Reserva> {
    const reserva = await this.reservasRepository.findOne({ where: { id } });
    if (!reserva) {
      throw new NotFoundException(`Reserva con ID ${id} no encontrada`);
    }
    return reserva;
  }

  async findDisponibilidad(fecha: string, hora: string, personas: number): Promise<Mesa[]> {
    const subQuery = this.reservasRepository.createQueryBuilder('reserva')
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
    return this.reservasRepository.find({ where: { fecha: hoy } });
  }

  async update(id: number, updateReservaDto: UpdateReservaDto): Promise<Reserva> {
    const reserva = await this.findOne(id);
    this.reservasRepository.merge(reserva, updateReservaDto);
    return this.reservasRepository.save(reserva);
  }

  async cancelarReserva(id: number): Promise<Reserva> {
    const reserva = await this.findOne(id);
    reserva.estado = 'cancelada';
    return this.reservasRepository.save(reserva);
  }

  async remove(id: number): Promise<void> {
    const result = await this.reservasRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Reserva con ID ${id} no encontrada`);
    }
  }
}
