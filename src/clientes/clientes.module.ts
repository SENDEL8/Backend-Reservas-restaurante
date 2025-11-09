import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClientesService } from './clientes.service';
import { ClientesController } from './clientes.controller';
import { Cliente } from './entities/cliente.entity';
import { EventsModule } from '../events/events.module';
import { AuthModule } from '../auth/auth.module';
import { ReservasModule } from '../reservas/reservas.module'; // Import ReservasModule

@Module({
  imports: [TypeOrmModule.forFeature([Cliente]), EventsModule, AuthModule, ReservasModule], // Add ReservasModule here
  controllers: [ClientesController],
  providers: [ClientesService],
})
export class ClientesModule {}
