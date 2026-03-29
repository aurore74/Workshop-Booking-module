import { DomainEvent } from './domain-event';

export class ReservationExpiredEvent implements DomainEvent {
  readonly type = 'reservation.expired';

  constructor(
    public readonly slotId: string,
    public readonly reservationId: string,
    public readonly occurredAt: Date = new Date(),
  ) {}
}