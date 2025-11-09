import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReservasService } from './reservas.service';
import { ReservasController } from './reservas.controller';
import { Reserva } from './entities/reserva.entity';
import { Mesa } from '../mesas/entities/mesa.entity';
import { Cliente } from '../clientes/entities/cliente.entity';
import { EventsModule } from '../events/events.module';
import { AuthModule } from '../auth/auth.module'; // Import AuthModule

@Module({
  imports: [TypeOrmModule.forFeature([Reserva, Mesa, Cliente]), EventsModule, AuthModule], // Add AuthModule here
  controllers: [ReservasController],
  providers: [ReservasService],
  exports: [TypeOrmModule.forFeature([Reserva])], // Export ReservaRepository
})
export class ReservasModule {}
