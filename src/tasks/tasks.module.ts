import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TasksService } from './tasks.service';
import { Mesa } from '../mesas/entities/mesa.entity';
import { Reserva } from '../reservas/entities/reserva.entity';
import { EventsModule } from '../events/events.module';

@Module({
  imports: [TypeOrmModule.forFeature([Mesa, Reserva]), EventsModule],
  providers: [TasksService],
})
export class TasksModule {}
