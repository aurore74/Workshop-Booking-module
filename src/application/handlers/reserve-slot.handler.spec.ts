import { EventBus } from '@nestjs/cqrs';
import { ReserveSlotCommand } from '../commands/reserve-slot.command';
import { ReserveSlotHandler } from './reserve-slot.handler';
import { Slot } from '../../domain/entities/slot';
import { InMemorySlotRepository } from '../../infrastruktur/repositories/in-memory-slot.repository';

describe('ReserveSlotHandler', () => {
  let repository: InMemorySlotRepository;
  beforeEach(() => {
    repository = new InMemorySlotRepository();
    repository.clear();
  });
  it('loads the slot, reserves it, saves it, and publishes a domain event', async () => {
    const slot = new Slot('slot-1', 'operator-1');
    await repository.save(slot);

    const eventBus = {
      publish: jest.fn(),
    } as unknown as EventBus;

    const handler = new ReserveSlotHandler(repository, eventBus);

    await handler.execute(
      new ReserveSlotCommand(
        'res-1',
        'slot-1',
        'requester-1',
        new Date('2026-03-22T12:00:00.000Z'),
      ),
    );

    const savedSlot = await repository.findById('slot-1');

    expect(savedSlot).not.toBeNull();
    expect(savedSlot!.status).toBe('Reserved');
    expect(savedSlot!.getReservation()).not.toBeNull();
    expect(savedSlot!.getReservation()!.id).toBe('res-1');
    expect(savedSlot!.getReservation()!.requesterId).toBe('requester-1');

    expect(eventBus.publish).toHaveBeenCalledTimes(1);
    expect(eventBus.publish).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'slot.reserved',
        slotId: 'slot-1',
        reservationId: 'res-1',
        requesterId: 'requester-1',
      }),
    );
  });
});