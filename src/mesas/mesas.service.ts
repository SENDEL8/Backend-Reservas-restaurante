import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Mesa } from './entities/mesa.entity';
import { CreateMesaDto } from './dto/create-mesa.dto';
import { UpdateMesaDto } from './dto/update-mesa.dto';
import { EventsGateway } from '../events/events.gateway';

@Injectable()
export class MesasService {
  constructor(
    @InjectRepository(Mesa)
    private readonly mesaRepository: Repository<Mesa>,
    private readonly eventsGateway: EventsGateway,
  ) {}

  async create(createMesaDto: CreateMesaDto): Promise<Mesa> {
    const mesa = this.mesaRepository.create(createMesaDto);
    const savedMesa = await this.mesaRepository.save(mesa);
    this.eventsGateway.sendUpdate('mesas_updated');
    return savedMesa;
  }

  async findAll(): Promise<Mesa[]> {
    return this.mesaRepository.find({
      relations: ['reservas', 'reservas.cliente'],
    });
  }

  async findOne(id: number): Promise<Mesa> {
    const mesa = await this.mesaRepository.findOne({ where: { id } });
    if (!mesa) {
      throw new NotFoundException(`Mesa con ID ${id} no encontrada`);
    }
    return mesa;
  }

  async obtenerEstadoGeneral(): Promise<Mesa[]> {
    return this.mesaRepository.find();
  }

  async updateEstado(id: number, estado: 'disponible' | 'ocupada' | 'reservada' | 'mantenimiento'): Promise<Mesa> {
    const mesa = await this.findOne(id);
    mesa.estado = estado;
    const updatedMesa = await this.mesaRepository.save(mesa);
    this.eventsGateway.sendUpdate('mesas_updated');
    return updatedMesa;
  }

  async update(id: number, updateMesaDto: UpdateMesaDto): Promise<Mesa> {
    const mesa = await this.findOne(id); // Reuses findOne to check existence
    this.mesaRepository.merge(mesa, updateMesaDto);
    const updatedMesa = await this.mesaRepository.save(mesa);
    this.eventsGateway.sendUpdate('mesas_updated');
    return updatedMesa;
  }

  async remove(id: number): Promise<void> {
    const result = await this.mesaRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Mesa con ID ${id} no encontrada`);
    }
    this.eventsGateway.sendUpdate('mesas_updated');
  }
}
