import { DomainEvent } from './domain-event';

export class ReservationCancelledEvent implements DomainEvent {
  readonly type = 'reservation.cancelled';

  constructor(
    public readonly slotId: string,
    public readonly reservationId: string,
    public readonly occurredAt: Date = new Date(),
  ) {}
}