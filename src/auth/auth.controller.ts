import { Controller, Post, Body, Get, UseGuards, Request, Param, ParseIntPipe, Delete, Patch } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';
import { UpdateAuthDto } from './dto/update-auth.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { User } from './entities/user.entity';
import { PoliciesGuard } from './guards/policies.guard';
import { CheckPolicies } from './decorators/policies.decorator';
import { Action, AppAbility } from './casl/casl-ability.factory';
import { Role, RoleName } from './entities/role.entity'; // Add this import

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() registerDto: RegisterAuthDto): Promise<User> {
    return this.authService.register(registerDto);
  }

  @Post('login')
  login(@Body() loginDto: LoginAuthDto): Promise<{ accessToken: string }> {
    return this.authService.login(loginDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@Request() req) {
    // req.user is populated by the JwtStrategy
    return req.user;
  }

  // New endpoints for user and role management
  @UseGuards(JwtAuthGuard, PoliciesGuard)
  @CheckPolicies({ action: Action.Read, subject: User })
  @Get('users')
  findAllUsers(): Promise<User[]> {
    return this.authService.findAllUsers();
  }

  @UseGuards(JwtAuthGuard, PoliciesGuard)
  @CheckPolicies({ action: Action.Update, subject: User })
  @Patch('users/:id')
  updateUser(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAuthDto: UpdateAuthDto,
  ): Promise<User> {
    return this.authService.updateUser(id, updateAuthDto);
  }

  @UseGuards(JwtAuthGuard, PoliciesGuard)
  @CheckPolicies({ action: Action.Update, subject: User })
  @Patch('users/:id/role')
  updateUserRole(
    @Param('id', ParseIntPipe) id: number,
    @Body('roleName') roleName: RoleName,
  ): Promise<User> {
    return this.authService.updateUserRole(id, roleName);
  }

  @UseGuards(JwtAuthGuard, PoliciesGuard)
  @CheckPolicies({ action: Action.Delete, subject: User })
  @Delete('users/:id')
  deleteUser(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.authService.deleteUser(id);
  }

  @UseGuards(JwtAuthGuard, PoliciesGuard)
  @CheckPolicies({ action: Action.Read, subject: Role }) // Use Role entity directly
  @Get('roles')
  findAllRoles(): Promise<Role[]> { // Return Promise<Role[]>
    return this.authService.findAllRoles();
  }
}
