import { Controller, Get, Post, Body, Put, Param, Delete, Query, ParseIntPipe, Patch, UseGuards } from '@nestjs/common';
import { ReservasService } from './reservas.service';
import { CreateReservaDto } from './dto/create-reserva.dto';
import { UpdateReservaDto } from './dto/update-reserva.dto';
import { Reserva } from './entities/reserva.entity';
import { Mesa } from '../mesas/entities/mesa.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PoliciesGuard } from '../auth/guards/policies.guard';
import { CheckPolicies } from '../auth/decorators/policies.decorator';
import { Action } from '../auth/casl/casl-ability.factory';

@Controller('reservas')
@UseGuards(JwtAuthGuard, PoliciesGuard) // Apply guards at controller level
export class ReservasController {
  constructor(private readonly reservasService: ReservasService) {}

  @Post()
  @CheckPolicies({ action: Action.Create, subject: Reserva })
  create(@Body() createReservaDto: CreateReservaDto): Promise<Reserva> {
    return this.reservasService.create(createReservaDto);
  }

  @Get()
  @CheckPolicies({ action: Action.Read, subject: Reserva })
  findAll(): Promise<Reserva[]> {
    return this.reservasService.findAll();
  }

  @Get('disponibilidad')
  @CheckPolicies({ action: Action.Create, subject: Reserva }) // Check ability to create Reserva for availability
  findDisponibilidad(
    @Query('fecha') fecha: string,
    @Query('hora') hora: string,
    @Query('personas', ParseIntPipe) personas: number,
  ): Promise<Mesa[]> {
    return this.reservasService.findDisponibilidad(fecha, hora, personas);
  }

  @Get('dia')
  @CheckPolicies({ action: Action.Read, subject: Reserva })
  findReservasDelDia(): Promise<Reserva[]> {
    return this.reservasService.findReservasDelDia();
  }

  @Get(':id')
  @CheckPolicies({ action: Action.Read, subject: Reserva })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Reserva> {
    return this.reservasService.findOne(id);
  }

  @Put(':id')
  @CheckPolicies({ action: Action.Update, subject: Reserva })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateReservaDto: UpdateReservaDto): Promise<Reserva> {
    return this.reservasService.update(id, updateReservaDto);
  }

  @Patch(':id/cancelar')
  @CheckPolicies({ action: Action.Update, subject: Reserva }) // Can update 'estado' to 'cancelada'
  cancelar(@Param('id', ParseIntPipe) id: number): Promise<Reserva> {
    return this.reservasService.cancelarReserva(id);
  }

  @Patch(':id/confirmar')
  @CheckPolicies({ action: Action.Update, subject: Reserva }) // Can update 'estado' to 'confirmada'
  confirmar(@Param('id', ParseIntPipe) id: number): Promise<Reserva> {
    return this.reservasService.confirmarReserva(id);
  }

  @Delete(':id')
  @CheckPolicies({ action: Action.Delete, subject: Reserva })
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.reservasService.remove(id);
  }
}
