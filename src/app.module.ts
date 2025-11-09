import { Module, NestModule, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MesasModule } from './mesas/mesas.module';
import { ClientesModule } from './clientes/clientes.module';
import { ReservasModule } from './reservas/reservas.module';
import { AuthModule } from './auth/auth.module';
import { Mesa } from './mesas/entities/mesa.entity';
import { Cliente } from './clientes/entities/cliente.entity';
import { Reserva } from './reservas/entities/reserva.entity';
import { User } from './auth/entities/user.entity';
import { Role } from './auth/entities/role.entity';
import { HorarioMiddleware } from './middleware/horario.middleware';
import { ReservasController } from './reservas/reservas.controller';
import { TasksModule } from './tasks/tasks.module';
import { EventsModule } from './events/events.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ScheduleModule.forRoot(),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DATABASE_HOST'),
        port: configService.get<number>('DATABASE_PORT'),
        username: configService.get<string>('DATABASE_USER'),
        password: configService.get<string>('DATABASE_PASS'),
        database: configService.get<string>('DATABASE_NAME'),
        entities: [Mesa, Cliente, Reserva, User, Role],
        synchronize: true, // Be cautious with this in production
      }),
    }),
    MesasModule,
    ClientesModule,
    ReservasModule,
    AuthModule,
    TasksModule,
    EventsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(HorarioMiddleware)
      .forRoutes({ path: 'reservas', method: RequestMethod.POST });
  }
}
