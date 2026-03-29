import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { GetSlotQuery } from '../queries/get-slot.query';
import { SLOT_REPOSITORY } from '../tokens/slot-repository.token';
import { SlotRepository } from '../../domain/repositories/slot.repository';
import { SlotNotFoundError } from '../../domain/error/domain.error';

@QueryHandler(GetSlotQuery)
export class GetSlotHandler implements IQueryHandler<GetSlotQuery> {
  constructor(
    @Inject(SLOT_REPOSITORY)
    private readonly slotRepository: SlotRepository,
  ) {}

  async execute(query: GetSlotQuery) {
    const slot = await this.slotRepository.findById(query.slotId);

    if (!slot) {
      throw new SlotNotFoundError(query.slotId);
    }

    return {
      id: slot.id,
      operatorId: slot.operatorId,
      status: slot.status,
      reservation: slot.getReservation()
        ? {
            id: slot.getReservation()!.id,
            slotId: slot.getReservation()!.slotId,
            requesterId: slot.getReservation()!.requesterId,
            status: slot.getReservation()!.status,
            confirmationDeadline:
              slot.getReservation()!.confirmationDeadline,
          }
        : null,
    };
  }
}