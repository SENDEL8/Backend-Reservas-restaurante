import { IsInt, IsString, IsDateString, IsOptional, Matches } from 'class-validator';

export class CreateReservaDto {
  @IsInt()
  clienteId: number;

  @IsInt()
  mesaId: number;

  @IsDateString()
  fecha: string;

  @IsString()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, { message: 'La hora de inicio debe tener el formato HH:MM' })
  horaInicio: string;

  @IsString()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, { message: 'La hora de fin debe tener el formato HH:MM' })
  horaFin: string;

  @IsInt()
  personas: number;

  @IsOptional()
  @IsString()
  notas?: string;
}
