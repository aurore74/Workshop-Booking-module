import { CommandHandler, EventBus, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { ReserveSlotCommand } from '../commands/reserve-slot.command';
import { SLOT_REPOSITORY } from '../tokens/slot-repository.token';
import { SlotRepository } from '../../domain/repositories/slot.repository';
import { SlotNotFoundError } from '../../domain/error/domain.error';
import { Reservation } from '../../domain/entities/reservation';

@CommandHandler(ReserveSlotCommand)
export class ReserveSlotHandler implements ICommandHandler<ReserveSlotCommand> {
  constructor(
    @Inject(SLOT_REPOSITORY)
    private readonly slotRepository: SlotRepository,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: ReserveSlotCommand): Promise<void> {
    const slot = await this.slotRepository.findById(command.slotId);

    if (!slot) {
      throw new SlotNotFoundError(command.slotId);
    }

    const reservation = new Reservation(
      command.reservationId,
      command.slotId,
      command.requesterId,
      'Reserved',
      command.confirmationDeadline,
    );

    slot.reserve(reservation);

    await this.slotRepository.save(slot);

    for (const event of slot.pullDomainEvents()) {
      this.eventBus.publish(event);
    }
  }
}