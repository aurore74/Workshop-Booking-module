import { Inject, Injectable } from '@nestjs/common';
import { ExpireReservationCommand } from '../../application/commands/expire-reservation.command';
import { SLOT_REPOSITORY } from '../../application/tokens/slot-repository.token';
import { CLOCK } from '../../application/tokens/clock.token';
import { SlotRepository } from '../../domain/repositories/slot.repository';
import { Clock } from '../clocks/clock';
import { ExpiryCommandSource } from './expiry-command-source';

@Injectable()
export class InMemoryExpiryCommandSource implements ExpiryCommandSource {
  constructor(
    @Inject(SLOT_REPOSITORY)
    private readonly slotRepository: SlotRepository,
    @Inject(CLOCK)
    private readonly clock: Clock,
  ) {}

  async collect(): Promise<ExpireReservationCommand[]> {
    const now = this.clock.now();
    const slots = await this.slotRepository.findAll();

    return slots.flatMap((slot) => {
      const reservation = slot.getReservation();

      if (
        reservation &&
        reservation.isActive() &&
        reservation.confirmationDeadline < now
      ) {
        return [new ExpireReservationCommand(slot.id)];
      }

      return [];
    });
  }
}