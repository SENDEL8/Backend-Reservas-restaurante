import { Controller, Get, Post, Body, Put, Param, Delete, Query, ParseIntPipe, Patch } from '@nestjs/common';
import { ReservasService } from './reservas.service';
import { CreateReservaDto } from './dto/create-reserva.dto';
import { UpdateReservaDto } from './dto/update-reserva.dto';
import { Reserva } from './entities/reserva.entity';
import { Mesa } from '../mesas/entities/mesa.entity';

@Controller('reservas')
export class ReservasController {
  constructor(private readonly reservasService: ReservasService) {}

  @Post()
  create(@Body() createReservaDto: CreateReservaDto): Promise<Reserva> {
    return this.reservasService.create(createReservaDto);
  }

  @Get()
  findAll(): Promise<Reserva[]> {
    return this.reservasService.findAll();
  }

  @Get('disponibilidad')
  findDisponibilidad(
    @Query('fecha') fecha: string,
    @Query('hora') hora: string,
    @Query('personas', ParseIntPipe) personas: number,
  ): Promise<Mesa[]> {
    return this.reservasService.findDisponibilidad(fecha, hora, personas);
  }

  @Get('dia')
  findReservasDelDia(): Promise<Reserva[]> {
    return this.reservasService.findReservasDelDia();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Reserva> {
    return this.reservasService.findOne(id);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateReservaDto: UpdateReservaDto): Promise<Reserva> {
    return this.reservasService.update(id, updateReservaDto);
  }

  @Patch(':id/cancelar')
  cancelar(@Param('id', ParseIntPipe) id: number): Promise<Reserva> {
    return this.reservasService.cancelarReserva(id);
  }

  @Patch(':id/confirmar')
  confirmar(@Param('id', ParseIntPipe) id: number): Promise<Reserva> {
    return this.reservasService.confirmarReserva(id);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.reservasService.remove(id);
  }
}
