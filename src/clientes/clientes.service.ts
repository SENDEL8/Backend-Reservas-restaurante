import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cliente } from './entities/cliente.entity';
import { CreateClienteDto } from './dto/create-cliente.dto';
import { UpdateClienteDto } from './dto/update-cliente.dto';
import { Reserva } from '../reservas/entities/reserva.entity';
import { EventsGateway } from '../events/events.gateway';

@Injectable()
export class ClientesService {
  constructor(
    @InjectRepository(Cliente)
    private readonly clienteRepository: Repository<Cliente>,
    @InjectRepository(Reserva)
    private readonly reservaRepository: Repository<Reserva>,
    private readonly eventsGateway: EventsGateway,
  ) {}

  async create(createClienteDto: CreateClienteDto): Promise<Cliente> {
    const cliente = this.clienteRepository.create(createClienteDto);
    const savedCliente = await this.clienteRepository.save(cliente);
    this.eventsGateway.sendUpdate('clientes_updated');
    return savedCliente;
  }

  async findAll(): Promise<Cliente[]> {
    const clientesWithReservationCount = await this.clienteRepository
      .createQueryBuilder('cliente')
      .leftJoin('cliente.reservas', 'reserva')
      .addSelect('COUNT(reserva.id)', 'reservationCount')
      .groupBy('cliente.id')
      .orderBy('COUNT(reserva.id)', 'DESC')
      .addOrderBy('cliente.nombre', 'ASC') // Secondary sort for consistency
      .getRawMany();

    // Map raw results back to Cliente entities
    return clientesWithReservationCount.map(raw => {
      const cliente = new Cliente();
      cliente.id = raw.cliente_id;
      cliente.nombre = raw.cliente_nombre;
      cliente.apellido = raw.cliente_apellido;
      cliente.telefono = raw.cliente_telefono;
      cliente.email = raw.cliente_email;
      cliente.reservationCount = parseInt(raw["reservationCount"], 10);
      return cliente;
    });
  }

  async findOne(id: number): Promise<Cliente> {
    const cliente = await this.clienteRepository.findOne({ where: { id } });
    if (!cliente) {
      throw new NotFoundException(`Cliente con ID ${id} no encontrado`);
    }
    return cliente;
  }

  async findReservasByCliente(clienteId: number): Promise<Reserva[]> {
    await this.findOne(clienteId); // Check if client exists
    return this.reservaRepository.find({
      where: { cliente: { id: clienteId } },
      relations: ['mesa'], // Optionally include table details
    });
  }

  async update(id: number, updateClienteDto: UpdateClienteDto): Promise<Cliente> {
    const cliente = await this.findOne(id);
    this.clienteRepository.merge(cliente, updateClienteDto);
    const updatedCliente = await this.clienteRepository.save(cliente);
    this.eventsGateway.sendUpdate('clientes_updated');
    return updatedCliente;
  }

  async remove(id: number): Promise<void> {
    const result = await this.clienteRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Cliente con ID ${id} no encontrado`);
    }
    this.eventsGateway.sendUpdate('clientes_updated');
  }
}
