import { IsString, IsNotEmpty } from 'class-validator';
import { RoleName } from '../entities/role.entity';

export class RegisterAuthDto {
  @IsNotEmpty()
  @IsString()
  nombre: string;

  @IsNotEmpty()
  @IsString()
  usuario: string;

  @IsNotEmpty()
  @IsString()
  contrasena: string;

  @IsNotEmpty()
  @IsString()
  rol: RoleName;
}
