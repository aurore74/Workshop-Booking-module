import { CommandBus } from '@nestjs/cqrs';
import { ExpireReservationCommand } from '../../application/commands/expire-reservation.command';
import { ReservationExpiryScheduler } from './reservation-expiry.scheduler';
import { ExpiryCommandSource } from '../expiry/expiry-command-source';

describe('ReservationExpiryScheduler', () => {
  it('dispatches one expire command per overdue reservation', async () => {
    const source: ExpiryCommandSource = {
      collect: jest.fn().mockResolvedValue([
        new ExpireReservationCommand('slot-1'),
        new ExpireReservationCommand('slot-2'),
      ]),
    };

    const commandBus = {
      execute: jest.fn().mockResolvedValue(undefined),
    } as unknown as CommandBus;

    const scheduler = new ReservationExpiryScheduler(source, 1000, commandBus);

    await scheduler.pollOnce();

    expect(source.collect).toHaveBeenCalledTimes(1);
    expect(commandBus.execute).toHaveBeenCalledTimes(2);
    expect(commandBus.execute).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ slotId: 'slot-1' }),
    );
    expect(commandBus.execute).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ slotId: 'slot-2' }),
    );
  });

  it('does nothing when there are no overdue reservations', async () => {
    const source: ExpiryCommandSource = {
      collect: jest.fn().mockResolvedValue([]),
    };

    const commandBus = {
      execute: jest.fn().mockResolvedValue(undefined),
    } as unknown as CommandBus;

    const scheduler = new ReservationExpiryScheduler(source, 1000, commandBus);

    await scheduler.pollOnce();

    expect(source.collect).toHaveBeenCalledTimes(1);
    expect(commandBus.execute).not.toHaveBeenCalled();
  });
});