import { DomainEvent } from './domain-event';

export class ReservationConfirmedEvent implements DomainEvent {
  readonly type = 'reservation.confirmed';

  constructor(
    public readonly slotId: string,
    public readonly reservationId: string,
    public readonly occurredAt: Date = new Date(),
  ) {}
}