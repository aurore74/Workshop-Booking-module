import { CommandHandler, EventBus, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { CancelReservationCommand } from '../commands/cancel-reservation.command';
import { SLOT_REPOSITORY } from '../tokens/slot-repository.token';
import { SlotRepository } from '../../domain/repositories/slot.repository';
import { SlotNotFoundError } from '../../domain/error/domain.error';

@CommandHandler(CancelReservationCommand)
export class CancelReservationHandler
  implements ICommandHandler<CancelReservationCommand>
{
  constructor(
    @Inject(SLOT_REPOSITORY)
    private readonly slotRepository: SlotRepository,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: CancelReservationCommand): Promise<void> {
    const slot = await this.slotRepository.findById(command.slotId);

    if (!slot) {
      throw new SlotNotFoundError(command.slotId);
    }

    slot.cancelReservation();

    await this.slotRepository.save(slot);

    for (const event of slot.pullDomainEvents()) {
      this.eventBus.publish(event);
    }
  }
}