import { Injectable } from '@nestjs/common';
import { Ability, AbilityBuilder, AbilityClass, ExtractSubjectType, InferSubjects } from '@casl/ability';
import { User } from '../entities/user.entity';
import { Role, RoleName } from '../entities/role.entity';
import { Mesa } from '../../mesas/entities/mesa.entity';
import { Cliente } from '../../clientes/entities/cliente.entity';
import { Reserva } from '../../reservas/entities/reserva.entity';

export enum Action {
  Manage = 'manage', // wildcard for any action
  Create = 'create',
  Read = 'read',
  Update = 'update',
  Delete = 'delete',
}

export type Subjects = InferSubjects<typeof Mesa | typeof Cliente | typeof Reserva | typeof User | typeof Role | 'all'>;

export type AppAbility = Ability<[Action, Subjects]>;

@Injectable()
export class CaslAbilityFactory {
  createForUser(user: User) {
    const { can, cannot, build } = new AbilityBuilder<AppAbility>(Ability as AbilityClass<AppAbility>);

    if (user.rol.rol === RoleName.ADMIN) {
      can(Action.Manage, 'all'); // Admins can do anything
    } else if (user.rol.rol === RoleName.RECEPCIONISTA) {
      // Recepcionista can read everything
      can(Action.Read, 'all');
      can(Action.Read, Mesa); // Explicitly allow reading Mesa

      // Recepcionista can create clients
      can(Action.Create, Cliente);
      // But cannot update or delete clients
      cannot(Action.Update, Cliente);
      cannot(Action.Delete, Cliente);

      // Recepcionista can create reservations
      can(Action.Create, Reserva);
      // Can confirm and cancel reservations
      can(Action.Update, Reserva, 'estado', { estado: 'confirmada' });
      can(Action.Update, Reserva, 'estado', { estado: 'cancelada' });

      // Cannot create, update, or delete Mesas
      cannot(Action.Create, Mesa);
      cannot(Action.Update, Mesa);
      cannot(Action.Delete, Mesa);
      // Cannot manage (create, update, delete) Users
      cannot(Action.Manage, User);
      // Cannot delete any entity generally
      cannot(Action.Delete, 'all');
    }

    return build({
      detectSubjectType: item => item.constructor as ExtractSubjectType<Subjects>
    });
  }
}
