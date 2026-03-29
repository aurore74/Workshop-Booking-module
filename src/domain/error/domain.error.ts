export abstract class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class SlotNotFoundError extends DomainError {
  constructor(slotId: string) {
    super(`Slot ${slotId} not found`);
  }
}

export class IllegalReservationTransitionError extends DomainError {
  constructor(from: string, to: string) {
    super(`Illegal reservation transition from ${from} to ${to}`);
  }
}

export class SlotAlreadyReservedError extends DomainError {
  constructor(slotId: string) {
    super(`Slot ${slotId} already has an active reservation`);
  }
}

export class ReservationNotFoundError extends DomainError {
  constructor(reservationId: string) {
    super(`Reservation ${reservationId} not found`);
  }
}