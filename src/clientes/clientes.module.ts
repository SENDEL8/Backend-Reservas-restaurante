import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClientesService } from './clientes.service';
import { ClientesController } from './clientes.controller';
import { Cliente } from './entities/cliente.entity';
import { Reserva } from '../reservas/entities/reserva.entity';
import { EventsModule } from '../events/events.module';

@Module({
  imports: [TypeOrmModule.forFeature([Cliente, Reserva]), EventsModule],
  controllers: [ClientesController],
  providers: [ClientesService],
})
export class ClientesModule {}
