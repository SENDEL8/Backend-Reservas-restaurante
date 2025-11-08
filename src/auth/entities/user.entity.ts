import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, BeforeInsert } from 'typeorm';
import { Role } from './role.entity';
import * as bcrypt from 'bcrypt';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nombre: string;

  @Column({ unique: true })
  usuario: string;

  @Column()
  contrasena: string;

  @ManyToOne(() => Role, role => role.users, { eager: true })
  rol: Role;

  @BeforeInsert()
  async hashPassword() {
    console.log('Hashing password before insert...');
    console.log('Original password:', this.contrasena);
    this.contrasena = await bcrypt.hash(this.contrasena, 10);
    console.log('Hashed password:', this.contrasena);
  }

  async validatePassword(password: string): Promise<boolean> {
    console.log('Validating password...');
    console.log('Input password:', password);
    console.log('Stored hashed password:', this.contrasena);
    return bcrypt.compare(password, this.contrasena);
  }
}
