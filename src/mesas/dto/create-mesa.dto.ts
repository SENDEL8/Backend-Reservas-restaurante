import { IsNumber, IsString, IsOptional, IsIn } from 'class-validator';

export class CreateMesaDto {
  @IsNumber()
  numero: number;

  @IsNumber()
  capacidad: number;

  @IsString()
  ubicacion: string;

  @IsOptional()
  @IsIn(['disponible', 'ocupada', 'reservada', 'mantenimiento'])
  estado?: 'disponible' | 'ocupada' | 'reservada' | 'mantenimiento';
}
