import { Controller, Get, Post, Body, Put, Param, Delete, ParseIntPipe, UseGuards, Patch } from '@nestjs/common';
import { MesasService } from './mesas.service';
import { CreateMesaDto } from './dto/create-mesa.dto';
import { UpdateMesaDto } from './dto/update-mesa.dto';
import { Mesa } from './entities/mesa.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PoliciesGuard } from '../auth/guards/policies.guard';
import { CheckPolicies } from '../auth/decorators/policies.decorator';
import { Action } from '../auth/casl/casl-ability.factory';
import { UpdateMesaEstadoDto } from './dto/update-mesa-estado.dto';

@Controller('mesas')
export class MesasController {
  constructor(private readonly mesasService: MesasService) {}

  @Post()
  @UseGuards(JwtAuthGuard, PoliciesGuard)
  @CheckPolicies({ action: Action.Create, subject: Mesa })
  create(@Body() createMesaDto: CreateMesaDto): Promise<Mesa> {
    return this.mesasService.create(createMesaDto);
  }

  @Get()
  findAll(): Promise<Mesa[]> {
    return this.mesasService.findAll();
  }

  @Get('status')
  obtenerEstadoGeneral(): Promise<Mesa[]> {
    return this.mesasService.obtenerEstadoGeneral();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Mesa> {
    return this.mesasService.findOne(id);
  }

  @Patch(':id/estado')
  updateEstado(@Param('id', ParseIntPipe) id: number, @Body() updateMesaEstadoDto: UpdateMesaEstadoDto): Promise<Mesa> {
    return this.mesasService.updateEstado(id, updateMesaEstadoDto.estado);
  }

  @Put(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateMesaDto: UpdateMesaDto): Promise<Mesa> {
    return this.mesasService.update(id, updateMesaDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.mesasService.remove(id);
  }
}
