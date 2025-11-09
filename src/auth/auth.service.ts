import { Injectable, UnauthorizedException, NotFoundException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { Role, RoleName } from './entities/role.entity';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';
import { UpdateAuthDto } from './dto/update-auth.dto';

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

    if (user && user.contrasena && (await user.validatePassword(contrasena))) {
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

  // New methods for user and role management
  async findAllUsers(): Promise<User[]> {
    return this.userRepository.find({ relations: ['rol'] });
  }

  async findOneUser(id: number): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id }, relations: ['rol'] });
    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }
    return user;
  }

  async updateUserRole(id: number, roleName: RoleName): Promise<User> {
    const user = await this.findOneUser(id);
    const role = await this.roleRepository.findOne({ where: { rol: roleName } });
    if (!role) {
      throw new NotFoundException(`Rol '${roleName}' no encontrado`);
    }
    user.rol = role;
    return this.userRepository.save(user);
  }

  async updateUser(id: number, updateAuthDto: UpdateAuthDto): Promise<User> {
    const user = await this.findOneUser(id);

    if (updateAuthDto.usuario && updateAuthDto.usuario !== user.usuario) {
      const existingUser = await this.userRepository.findOne({ where: { usuario: updateAuthDto.usuario } });
      if (existingUser && existingUser.id !== id) {
        throw new ConflictException('El nombre de usuario ya existe');
      }
    }

    if (updateAuthDto.rol) {
      const role = await this.roleRepository.findOne({ where: { rol: updateAuthDto.rol } });
      if (!role) {
        throw new NotFoundException(`Rol '${updateAuthDto.rol}' no encontrado`);
      }
      user.rol = role;
    }

    // Update other properties
    user.nombre = updateAuthDto.nombre ?? user.nombre;
    user.usuario = updateAuthDto.usuario ?? user.usuario;
    // Password update should be handled separately if needed, not via a general update DTO

    return this.userRepository.save(user);
  }

  async deleteUser(id: number): Promise<void> {
    const result = await this.userRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }
  }

  async findAllRoles(): Promise<Role[]> {
    return this.roleRepository.find();
  }

  // Seed roles if they don't exist
  async onModuleInit() {
    // Seed roles if they don't exist
    const rolesToSeed = [RoleName.ADMIN, RoleName.RECEPCIONISTA, RoleName.VIEWER];
    const createdRoles: { [key in RoleName]?: Role } = {};

    for (const roleName of rolesToSeed) {
      let role = await this.roleRepository.findOne({ where: { rol: roleName } });
      if (!role) {
        role = this.roleRepository.create({ rol: roleName });
        await this.roleRepository.save(role);
      }
      createdRoles[roleName] = role;
    }

    // Create admin user if it doesn't exist
    const adminUsername = 'admin';
    const adminPassword = 'admin123'; // The BeforeInsert hook in User entity will hash this
    const adminRole = createdRoles[RoleName.ADMIN];

    if (adminRole) {
      const existingAdmin = await this.userRepository.findOne({ where: { usuario: adminUsername } });

      if (!existingAdmin) {
        const adminUser = this.userRepository.create({
          nombre: 'Administrador',
          usuario: adminUsername,
          contrasena: adminPassword,
          rol: adminRole,
        });
        await this.userRepository.save(adminUser);
        console.log('Admin user created successfully.');
        console.log(`Admin user '${adminUsername}' created with password '${adminPassword}' (will be hashed).`);
      }
    } else {
      console.error('Admin role not found, cannot create admin user.');
    }
  }
}
