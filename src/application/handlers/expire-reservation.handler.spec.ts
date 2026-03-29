import { EventBus } from '@nestjs/cqrs';
import { ExpireReservationCommand } from '../commands/expire-reservation.command';
import { ExpireReservationHandler } from './expire-reservation.handler';
import { Slot } from '../../domain/entities/slot';
import { Reservation } from '../../domain/entities/reservation';
import { InMemorySlotRepository } from '../../infrastruktur/repositories/in-memory-slot.repository';
import { Clock } from '../../infrastruktur/clocks/clock';

describe('ExpireReservationHandler', () => {
  it('uses the injected clock, expires the reservation, saves it, and publishes a domain event', async () => {
    const repository = new InMemorySlotRepository();
    const slot = new Slot('slot-1', 'operator-1');
    const reservation = new Reservation(
      'res-1',
      'slot-1',
      'requester-1',
      'Reserved',
      new Date('2026-03-22T12:00:00.000Z'),
    );

    slot.reserve(reservation);
    slot.pullDomainEvents();
    await repository.save(slot);

    const clock: Clock = {
      now: jest.fn().mockReturnValue(new Date('2026-03-22T13:00:00.000Z')),
    };

    const eventBus = {
      publish: jest.fn(),
    } as unknown as EventBus;

    const handler = new ExpireReservationHandler(repository, clock, eventBus);

    await handler.execute(new ExpireReservationCommand('slot-1'));

    const savedSlot = await repository.findById('slot-1');

    expect(clock.now).toHaveBeenCalledTimes(1);
    expect(savedSlot).not.toBeNull();
    expect(savedSlot!.status).toBe('Cancelled');
    expect(savedSlot!.getReservation()).not.toBeNull();
    expect(savedSlot!.getReservation()!.status).toBe('Expired');

    expect(eventBus.publish).toHaveBeenCalledTimes(1);
    expect(eventBus.publish).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'reservation.expired',
        slotId: 'slot-1',
        reservationId: 'res-1',
      }),
    );
  });
});