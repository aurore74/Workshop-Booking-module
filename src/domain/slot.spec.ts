import { Slot } from '../../src/domain/entities/slot';
import { Reservation } from '../../src/domain/entities/reservation';
import {
  ReservationNotFoundError,
  SlotAlreadyReservedError,
} from '../../src/domain/error/domain.error';

describe('Slot', () => {
  const deadline = new Date('2026-03-22T12:00:00.000Z');

  function makeReservation(id: string) {
    return new Reservation(id, 'slot-1', 'req-1', 'Reserved', deadline);
  }

  it('reserves an available slot', () => {
    const slot = new Slot('slot-1', 'op-1');
    const reservation = makeReservation('res-1');

    slot.reserve(reservation);

    expect(slot.status).toBe('Reserved');
    expect(slot.getReservation()).toBe(reservation);
  });

  it('prevents a second active reservation on the same slot', () => {
    const slot = new Slot('slot-1', 'op-1');

    slot.reserve(makeReservation('res-1'));

    expect(() => slot.reserve(makeReservation('res-2'))).toThrow(
      SlotAlreadyReservedError,
    );
  });

  it('confirms the current reservation', () => {
    const slot = new Slot('slot-1', 'op-1');
    const reservation = makeReservation('res-1');
    slot.reserve(reservation);

    slot.confirmReservation(new Date('2026-03-22T11:00:00.000Z'));

    expect(slot.status).toBe('Confirmed');
    expect(slot.getReservation()?.status).toBe('Confirmed');
  });

  it('cancels the current reservation', () => {
    const slot = new Slot('slot-1', 'op-1');
    const reservation = makeReservation('res-1');
    slot.reserve(reservation);

    slot.cancelReservation();

    expect(slot.status).toBe('Cancelled');
    expect(slot.getReservation()?.status).toBe('Cancelled');
  });

  it('expires the current reservation', () => {
    const slot = new Slot('slot-1', 'op-1');
    const reservation = makeReservation('res-1');
    slot.reserve(reservation);

    slot.expireReservation(new Date('2026-03-22T13:00:00.000Z'));

    expect(slot.status).toBe('Cancelled');
    expect(slot.getReservation()?.status).toBe('Expired');
  });

  it('throws when confirming without reservation', () => {
    const slot = new Slot('slot-1', 'op-1');

    expect(() =>
      slot.confirmReservation(new Date('2026-03-22T11:00:00.000Z')),
    ).toThrow(ReservationNotFoundError);
  });
});