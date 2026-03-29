import { Reservation } from './entities/reservation';
import { IllegalReservationTransitionError } from './error/domain.error';

describe('Reservation', () => {
  const deadline = new Date('2026-03-22T12:00:00.000Z');

  it('confirms a reserved reservation before deadline', () => {
    const reservation = new Reservation(
      'res-1',
      'slot-1',
      'req-1',
      'Reserved',
      deadline,
    );

    reservation.confirm(new Date('2026-03-22T11:00:00.000Z'));

    expect(reservation.status).toBe('Confirmed');
  });

  it('cancels a reserved reservation', () => {
    const reservation = new Reservation(
      'res-1',
      'slot-1',
      'req-1',
      'Reserved',
      deadline,
    );

    reservation.cancel();

    expect(reservation.status).toBe('Cancelled');
  });

  it('expires a reserved reservation after deadline', () => {
    const reservation = new Reservation(
      'res-1',
      'slot-1',
      'req-1',
      'Reserved',
      deadline,
    );

    reservation.expire(new Date('2026-03-22T13:00:00.000Z'));

    expect(reservation.status).toBe('Expired');
  });

  it('throws when confirming a cancelled reservation', () => {
    const reservation = new Reservation(
      'res-1',
      'slot-1',
      'req-1',
      'Cancelled',
      deadline,
    );

    expect(() =>
      reservation.confirm(new Date('2026-03-22T11:00:00.000Z')),
    ).toThrow(IllegalReservationTransitionError);
  });

  it('throws when expiring before deadline', () => {
    const reservation = new Reservation(
      'res-1',
      'slot-1',
      'req-1',
      'Reserved',
      deadline,
    );

    expect(() =>
      reservation.expire(new Date('2026-03-22T11:00:00.000Z')),
    ).toThrow(IllegalReservationTransitionError);
  });

  it('reports active only when status is Reserved', () => {
    const reservation = new Reservation(
      'res-1',
      'slot-1',
      'req-1',
      'Reserved',
      deadline,
    );

    expect(reservation.isActive()).toBe(true);

    reservation.cancel();

    expect(reservation.isActive()).toBe(false);
  });
});