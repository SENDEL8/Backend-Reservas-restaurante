import { Controller, Get, Post, Body, Put, Param, Delete, ParseIntPipe, UseGuards } from '@nestjs/common';
import { ClientesService } from './clientes.service';
import { CreateClienteDto } from './dto/create-cliente.dto';
import { UpdateClienteDto } from './dto/update-cliente.dto';
import { Cliente } from './entities/cliente.entity';
import { Reserva } from '../reservas/entities/reserva.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PoliciesGuard } from '../auth/guards/policies.guard';
import { CheckPolicies } from '../auth/decorators/policies.decorator';
import { Action } from '../auth/casl/casl-ability.factory';

@Controller('clientes')
@UseGuards(JwtAuthGuard, PoliciesGuard) // Apply guards at controller level
export class ClientesController {
  constructor(private readonly clientesService: ClientesService) {}

  @Post()
  @CheckPolicies({ action: Action.Create, subject: Cliente })
  create(@Body() createClienteDto: CreateClienteDto): Promise<Cliente> {
    return this.clientesService.create(createClienteDto);
  }

  @Get()
  @CheckPolicies({ action: Action.Read, subject: Cliente })
  findAll(): Promise<Cliente[]> {
    return this.clientesService.findAll();
  }

  @Get(':id')
  @CheckPolicies({ action: Action.Read, subject: Cliente })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Cliente> {
    return this.clientesService.findOne(id);
  }

  @Get(':id/reservas')
  @CheckPolicies({ action: Action.Read, subject: Cliente })
  findReservas(@Param('id', ParseIntPipe) id: number): Promise<Reserva[]> {
    return this.clientesService.findReservasByCliente(id);
  }

  @Put(':id')
  @CheckPolicies({ action: Action.Update, subject: Cliente })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateClienteDto: UpdateClienteDto): Promise<Cliente> {
    return this.clientesService.update(id, updateClienteDto);
  }

  @Delete(':id')
  @CheckPolicies({ action: Action.Delete, subject: Cliente })
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.clientesService.remove(id);
  }
}
