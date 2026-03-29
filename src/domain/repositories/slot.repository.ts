import { Slot } from '../entities/slot';

export interface SlotRepository {
  findById(slotId: string): Promise<Slot | null>;
  save(slot: Slot): Promise<void>;
  findAll(): Promise<Slot[]>;
  seed?(slots: Slot[]): Promise<void>;
}
