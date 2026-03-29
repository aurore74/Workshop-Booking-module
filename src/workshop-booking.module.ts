import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';

import { SLOT_REPOSITORY } from './application/tokens/slot-repository.token';
import { CLOCK } from './application/tokens/clock.token';
import { EXPIRY_COMMAND_SOURCE } from './application/tokens/expiry-command-source.token';
import { POLLING_INTERVAL_MS } from './application/tokens/polling-interval.token';

import { ReserveSlotHandler } from './application/handlers/reserve-slot.handler';
import { ConfirmReservationHandler } from './application/handlers/confirm-reservation.handler';
import { CancelReservationHandler } from './application/handlers/cancel-reservation.handler';
import { ExpireReservationHandler } from './application/handlers/expire-reservation.handler';
import { GetSlotHandler } from './application/handlers/get-slot.handler';

import { InMemorySlotRepository } from './infrastruktur/repositories/in-memory-slot.repository';
import { SystemClock } from './infrastruktur/clocks/system-clock';
import { InMemoryExpiryCommandSource } from './infrastruktur/expiry/in-memory-expiry-command-source';
import { ReservationExpiryScheduler } from './infrastruktur/scheduler/reservation-expiry.scheduler';

const commandHandlers = [
  ReserveSlotHandler,
  ConfirmReservationHandler,
  CancelReservationHandler,
  ExpireReservationHandler,
];

const queryHandlers = [GetSlotHandler];

@Module({
  imports: [CqrsModule],
  providers: [
    ...commandHandlers,
    ...queryHandlers,
    ReservationExpiryScheduler,
    {
      provide: SLOT_REPOSITORY,
      useClass: InMemorySlotRepository,
    },
    {
      provide: CLOCK,
      useClass: SystemClock,
    },
    {
      provide: EXPIRY_COMMAND_SOURCE,
      useClass: InMemoryExpiryCommandSource,
    },
    {
      provide: POLLING_INTERVAL_MS,
      useValue: 1000,
    },
  ],
  exports: [ReservationExpiryScheduler],
})
export class WorkshopBookingModule {}