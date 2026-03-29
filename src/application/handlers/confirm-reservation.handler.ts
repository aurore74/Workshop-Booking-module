import { CommandHandler, EventBus, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { ConfirmReservationCommand } from '../commands/confirm-reservation.command';
import { SLOT_REPOSITORY } from '../tokens/slot-repository.token';
import { CLOCK } from '../tokens/clock.token';
import { SlotRepository } from '../../domain/repositories/slot.repository';
import { SlotNotFoundError } from '../../domain/error/domain.error';
import { Clock } from '../../infrastruktur/clocks/clock';

@CommandHandler(ConfirmReservationCommand)
export class ConfirmReservationHandler
  implements ICommandHandler<ConfirmReservationCommand>
{
  constructor(
    @Inject(SLOT_REPOSITORY)
    private readonly slotRepository: SlotRepository,
    @Inject(CLOCK)
    private readonly clock: Clock,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: ConfirmReservationCommand): Promise<void> {
    const slot = await this.slotRepository.findById(command.slotId);

    if (!slot) {
      throw new SlotNotFoundError(command.slotId);
    }

    slot.confirmReservation(this.clock.now());

    await this.slotRepository.save(slot);

    for (const event of slot.pullDomainEvents()) {
      this.eventBus.publish(event);
    }
  }
}