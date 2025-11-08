import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MesasService } from './mesas.service';
import { MesasController } from './mesas.controller';
import { Mesa } from './entities/mesa.entity';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([Mesa]), AuthModule],
  controllers: [MesasController],
  providers: [MesasService],
  exports: [MesasService], // Export MesasService if it needs to be used by other modules
})
export class MesasModule {}
