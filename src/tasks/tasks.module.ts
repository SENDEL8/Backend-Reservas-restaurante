import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TasksService } from './tasks.service';
import { Mesa } from '../mesas/entities/mesa.entity';
import { Reserva } from '../reservas/entities/reserva.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Mesa, Reserva])],
  providers: [TasksService],
})
export class TasksModule {}
