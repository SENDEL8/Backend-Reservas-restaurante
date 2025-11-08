import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Reserva } from '../../reservas/entities/reserva.entity'; // Assuming Reserva entity will be in a 'reservas' module

@Entity('mesas')
export class Mesa {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  numero: number;

  @Column()
  capacidad: number;

  @Column()
  ubicacion: string;

  @Column({ default: 'disponible' })
  estado: 'disponible' | 'ocupada' | 'reservada' | 'mantenimiento';

  @OneToMany(() => Reserva, (reserva) => reserva.mesa)
  reservas: Reserva[];
}
