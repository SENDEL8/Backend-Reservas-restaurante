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
@UseGuards(JwtAuthGuard, PoliciesGuard) // Apply guards at controller level
export class MesasController {
  constructor(private readonly mesasService: MesasService) {}

  @Post()
  @CheckPolicies({ action: Action.Create, subject: Mesa })
  create(@Body() createMesaDto: CreateMesaDto): Promise<Mesa> {
    return this.mesasService.create(createMesaDto);
  }

  @Get()
  @CheckPolicies({ action: Action.Read, subject: Mesa })
  findAll(): Promise<Mesa[]> {
    return this.mesasService.findAll();
  }

  @Get('status')
  @CheckPolicies({ action: Action.Read, subject: Mesa })
  obtenerEstadoGeneral(): Promise<Mesa[]> {
    return this.mesasService.obtenerEstadoGeneral();
  }

  @Get(':id')
  @CheckPolicies({ action: Action.Read, subject: Mesa })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Mesa> {
    return this.mesasService.findOne(id);
  }

  @Patch(':id/estado')
  @CheckPolicies({ action: Action.Update, subject: Mesa })
  updateEstado(@Param('id', ParseIntPipe) id: number, @Body() updateMesaEstadoDto: UpdateMesaEstadoDto): Promise<Mesa> {
    return this.mesasService.updateEstado(id, updateMesaEstadoDto.estado);
  }

  @Put(':id')
  @CheckPolicies({ action: Action.Update, subject: Mesa })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateMesaDto: UpdateMesaDto): Promise<Mesa> {
    return this.mesasService.update(id, updateMesaDto);
  }

  @Delete(':id')
  @CheckPolicies({ action: Action.Delete, subject: Mesa })
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.mesasService.remove(id);
  }
}
