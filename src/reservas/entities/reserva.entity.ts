import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Mesa } from '../../mesas/entities/mesa.entity';
import { Cliente } from '../../clientes/entities/cliente.entity';

@Entity('reservas')
export class Reserva {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Cliente, (cliente) => cliente.reservas, { eager: true })
  cliente: Cliente;

  @ManyToOne(() => Mesa, (mesa) => mesa.reservas, { eager: true })
  mesa: Mesa;

  @Column({ type: 'date' })
  fecha: string;

  @Column({ type: 'time' })
  horaInicio: string;

  @Column({ type: 'time' })
  horaFin: string;

  @Column()
  personas: number;

  @Column({ default: 'pendiente' })
  estado: 'pendiente' | 'confirmada' | 'cancelada' | 'completada' | 'en_curso';

  @Column({ nullable: true })
  notas: string;
}
