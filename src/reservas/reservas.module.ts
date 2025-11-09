import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReservasService } from './reservas.service';
import { ReservasController } from './reservas.controller';
import { Reserva } from './entities/reserva.entity';
import { Mesa } from '../mesas/entities/mesa.entity';
import { Cliente } from '../clientes/entities/cliente.entity';
import { EventsModule } from '../events/events.module';

@Module({
  imports: [TypeOrmModule.forFeature([Reserva, Mesa, Cliente]), EventsModule],
  controllers: [ReservasController],
  providers: [ReservasService],
})
export class ReservasModule {}
