import { IsString, IsOptional, IsIn, IsInt, Matches } from 'class-validator';

export class UpdateReservaDto {
  @IsOptional()
  @IsIn(['pendiente', 'confirmada', 'cancelada', 'completada'])
  estado?: 'pendiente' | 'confirmada' | 'cancelada' | 'completada';

  @IsOptional()
  @IsInt()
  mesaId?: number;

  @IsOptional()
  @IsString()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, { message: 'La hora de inicio debe tener el formato HH:MM' })
  horaInicio?: string;

  @IsOptional()
  @IsString()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, { message: 'La hora de fin debe tener el formato HH:MM' })
  horaFin?: string;

  @IsOptional()
  @IsString()
  notas?: string;
}
