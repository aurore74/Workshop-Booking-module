import { DomainEvent } from './domain-event';

export class SlotReservedEvent implements DomainEvent {
  readonly type = 'slot.reserved';

  constructor(
    public readonly slotId: string,
    public readonly reservationId: string,
    public readonly requesterId: string,
    public readonly occurredAt: Date = new Date(),
  ) {}
}