import { ExpireReservationCommand } from '../../application/commands/expire-reservation.command';

export interface ExpiryCommandSource {
  collect(): Promise<ExpireReservationCommand[]>;
}