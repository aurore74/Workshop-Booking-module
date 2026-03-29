import { Injectable } from '@nestjs/common';
import { Slot } from '../../domain/entities/slot';
import { SlotRepository } from '../../domain/repositories/slot.repository';

@Injectable()
export class InMemorySlotRepository implements SlotRepository {
  private readonly slots = new Map<string, Slot>();
  clear(): void {
    this.slots.clear();
  }

  async findById(slotId: string): Promise<Slot | null> {
    return this.slots.get(slotId) ?? null;
  }

  async save(slot: Slot): Promise<void> {
    this.slots.set(slot.id, slot);
  }

  async findAll(): Promise<Slot[]> {
    return Array.from(this.slots.values());
  }

  async seed(slots: Slot[]): Promise<void> {
    for (const slot of slots) {
      this.slots.set(slot.id, slot);
    }
  }
}