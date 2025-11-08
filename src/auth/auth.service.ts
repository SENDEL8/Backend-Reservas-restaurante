import { Injectable, UnauthorizedException, NotFoundException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { Role, RoleName } from './entities/role.entity';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    private jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterAuthDto): Promise<User> {
    const { nombre, usuario, contrasena, rol: roleName } = registerDto;

    const existingUser = await this.userRepository.findOne({ where: { usuario } });
    if (existingUser) {
      throw new ConflictException('El nombre de usuario ya existe');
    }

    const role = await this.roleRepository.findOne({ where: { rol: roleName } });
    if (!role) {
      throw new NotFoundException(`Rol '${roleName}' no encontrado`);
    }

    const user = this.userRepository.create({
      nombre,
      usuario,
      contrasena, // Hashing is done by the @BeforeInsert hook in the entity
      rol: role,
    });

    return this.userRepository.save(user);
  }

  async login(loginDto: LoginAuthDto): Promise<{ accessToken: string }> {
    const { usuario, contrasena } = loginDto;
    const user = await this.userRepository.findOne({ where: { usuario } });

    if (user && (await user.validatePassword(contrasena))) {
      const payload = { usuario: user.usuario, sub: user.id, rol: user.rol.rol };
      return {
        accessToken: this.jwtService.sign(payload),
      };
    }
    throw new UnauthorizedException('Credenciales incorrectas');
  }

  async validateUser(id: number): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new UnauthorizedException();
    }
    return user;
  }

  // Seed roles if they don't exist
  async onModuleInit() {
    for (const roleName of Object.values(RoleName)) {
        let role = await this.roleRepository.findOne({ where: { rol: roleName } });
        if (!role) {
            role = this.roleRepository.create({ rol: roleName });
            await this.roleRepository.save(role);
        }
    }
  }
}
