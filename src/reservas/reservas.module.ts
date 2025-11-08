import { Module, NestModule, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReservasService } from './reservas.service';
import { ReservasController } from './reservas.controller';
import { Reserva } from './entities/reserva.entity';
import { Mesa } from '../mesas/entities/mesa.entity';
import { Cliente } from '../clientes/entities/cliente.entity';
import { HorarioMiddleware } from '../middleware/horario.middleware';

@Module({
  imports: [TypeOrmModule.forFeature([Reserva, Mesa, Cliente])],
  providers: [ReservasService],
  controllers: [ReservasController],
  exports: [ReservasService],
})
export class ReservasModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(HorarioMiddleware)
      .forRoutes(
        { path: 'reservas', method: RequestMethod.POST },
        { path: 'reservas/:id', method: RequestMethod.PUT },
      );
  }
}
