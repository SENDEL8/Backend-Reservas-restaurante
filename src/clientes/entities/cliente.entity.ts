import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Reserva } from '../../reservas/entities/reserva.entity'; // Assuming Reserva entity will be in a 'reservas' module

@Entity('clientes')
export class Cliente {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nombre: string;

  @Column({ nullable: true, default: '' })
  apellido: string;

  @Column()
  telefono: string;

  @Column({ nullable: true })
  email: string;

  @OneToMany(() => Reserva, (reserva) => reserva.cliente)
  reservas: Reserva[];

  // This property will be populated dynamically and is not a database column
  reservationCount?: number;
}
