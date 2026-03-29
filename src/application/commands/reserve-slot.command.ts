export class ReserveSlotCommand {
	constructor(
		public readonly reservationId: string,
		public readonly slotId: string,
		public readonly requesterId: string,
		public readonly confirmationDeadline: Date,
	) {}
}
