import { Injectable } from '@nestjs/common';
import { Ability, AbilityBuilder, AbilityClass, ExtractSubjectType, InferSubjects } from '@casl/ability';
import { User } from '../entities/user.entity';
import { Role, RoleName } from '../entities/role.entity'; // Import Role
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
      can(Action.Manage, Reserva);
      can(Action.Read, Mesa);
      can(Action.Read, Cliente);
      can(Action.Create, Cliente);
      can(Action.Update, Cliente);
    } else {
      can(Action.Read, 'all'); // Viewers can read everything
    }

    return build({
      detectSubjectType: item => item.constructor as ExtractSubjectType<Subjects>
    });
  }
}
