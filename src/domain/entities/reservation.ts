import { IllegalReservationTransitionError } from '../error/domain.error';

/**
 * ReservationStatus beschreibt den Status einer Reservierung
 */
export type ReservationStatus =
  | 'Reserved'
  | 'Confirmed'
  | 'Cancelled'
  | 'Expired';

/**
 * Die Reservation-Klasse repräsentiert eine Reservierung für einen Slot
 */
export class Reservation {
  constructor(
    public readonly id: string,
    public readonly slotId: string,
    public readonly requesterId: string,
    public status: ReservationStatus,
    public readonly confirmationDeadline: Date,
  ) {}

  confirm(now: Date): void {
    if (this.status !== 'Reserved') {
      throw new IllegalReservationTransitionError(this.status, 'Confirmed');
    }

    if (now > this.confirmationDeadline) {
      throw new IllegalReservationTransitionError(this.status, 'Confirmed');
    }

    this.status = 'Confirmed';
  }

  cancel(): void {
    if (this.status !== 'Reserved') {
      throw new IllegalReservationTransitionError(this.status, 'Cancelled');
    }

    this.status = 'Cancelled';
  }

  expire(now: Date): void {
    if (this.status !== 'Reserved') {
      throw new IllegalReservationTransitionError(this.status, 'Expired');
    }

    if (now <= this.confirmationDeadline) {
      throw new IllegalReservationTransitionError(this.status, 'Expired');
    }

    this.status = 'Expired';
  }

  isActive(): boolean {
    return this.status === 'Reserved';
  }
}