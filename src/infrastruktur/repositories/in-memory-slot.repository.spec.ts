import { InMemorySlotRepository } from './in-memory-slot.repository';
import { Slot } from '../../domain/entities/slot';

describe('InMemorySlotRepository', () => {
  it('saves and retrieves a slot', async () => {
    const repository = new InMemorySlotRepository();
    const slot = new Slot('slot-1', 'operator-1');

    await repository.save(slot);

    const found = await repository.findById('slot-1');

    expect(found).toBe(slot);
  });

  it('returns all saved slots', async () => {
    const repository = new InMemorySlotRepository();

    await repository.save(new Slot('slot-1', 'operator-1'));
    await repository.save(new Slot('slot-2', 'operator-2'));

    const slots = await repository.findAll();

    expect(slots).toHaveLength(2);
  });
});