import { IsEnum, IsString } from 'class-validator';

// This should match the type in the frontend service
type MesaEstado = 'disponible' | 'ocupada' | 'reservada' | 'mantenimiento';

export class UpdateMesaEstadoDto {
  @IsString()
  @IsEnum(['disponible', 'ocupada', 'reservada', 'mantenimiento'])
  estado: MesaEstado;
}
