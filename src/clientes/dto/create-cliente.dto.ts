import { IsString, IsOptional, IsEmail } from 'class-validator';

export class CreateClienteDto {
  @IsString()
  nombre: string;

  @IsString()
  apellido: string; // Added apellido field

  @IsString()
  telefono: string;

  @IsOptional()
  @IsEmail()
  email?: string;
}
