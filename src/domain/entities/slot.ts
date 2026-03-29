
import { Reservation } from './reservation';
import {
  ReservationNotFoundError,
  SlotAlreadyReservedError,
} from '../error/domain.error';
import { SlotReservedEvent } from '../events/slot-reserved.event';
import { ReservationExpiredEvent } from '../events/reservation-expired.event';


// SlotStatus beschreibt den aktuellen Status eines Slots
export type SlotStatus = 'Available' | 'Reserved' | 'Confirmed' | 'Cancelled';

export class Slot {



  /**
   * Die aktuelle Reservierung für diesen Slot (null, wenn keine vorhanden)
   */
  private reservation: Reservation | null = null;
  /**
   * Der Status des Slots
   */
  public status: SlotStatus = 'Available';
  /**
   * Liste der Domain-Events, die für diesen Slot generiert wurden
   */
  private domainEvents: any[] = [];


  /**
   * Konstruktor für Slot mit eindeutiger ID und Operator-ID
   */
  constructor(public readonly id: string, public readonly operatorId: string) {}



  /**
   * Reserviert den Slot für eine bestimmte Reservierung
   */
  reserve(reservation: Reservation): void {
    if (this.reservation && this.reservation.isActive()) {
      // Fehler, wenn der Slot bereits reserviert ist
      throw new SlotAlreadyReservedError(this.id);
    }

    this.reservation = reservation;
    this.status = 'Reserved';
    // Domain-Event hinzufügen
    this.domainEvents.push(
      new SlotReservedEvent(this.id, reservation.id, reservation.requesterId)
    );
  }



  /**
   * Bestätigt die Reservierung für diesen Slot
   */
  confirmReservation(now: Date): void {
    if (!this.reservation) {
      // Fehler, wenn keine Reservierung vorhanden ist
      throw new ReservationNotFoundError('unknown');
    }

    this.reservation.confirm(now);
    this.status = 'Confirmed';
  }



  /**
   * Storniert die Reservierung für diesen Slot
   */
  cancelReservation(): void {
    if (!this.reservation) {
      // Fehler, wenn keine Reservierung vorhanden ist
      throw new ReservationNotFoundError('unknown');
    }

    this.reservation.cancel();
    this.status = 'Cancelled';
  }



  /**
   * Lässt die Reservierung ablaufen (z.B. bei Zeitüberschreitung)
   */
  expireReservation(now: Date): void {
    if (!this.reservation) {
      // Fehler, wenn keine Reservierung vorhanden ist
      throw new ReservationNotFoundError('unknown');
    }

    this.reservation.expire(now);
    this.status = 'Cancelled';
    // Domain-Event für abgelaufene Reservierung hinzufügen
    this.domainEvents.push(
      new ReservationExpiredEvent(this.id, this.reservation.id)
    );
  }



  /**
   * Gibt die aktuelle Reservierung zurück (oder null)
   */
  getReservation(): Reservation | null {
    return this.reservation;
  }

  /**
   * Gibt alle gesammelten Domain-Events zurück und leert die Liste
   */
  pullDomainEvents(): any[] {
    const events = [...this.domainEvents];
    this.domainEvents = [];
    return events;
  }
}