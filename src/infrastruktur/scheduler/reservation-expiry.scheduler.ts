import { CommandBus } from '@nestjs/cqrs';

export class ReservationExpiryScheduler {
	constructor(
		private readonly source: any,
		private readonly pollingInterval: number,
		private readonly commandBus: CommandBus,
	) {}

	async pollOnce(): Promise<void> {
		const commands = await this.source.collect();
		for (const command of commands) {
			await this.commandBus.execute(command);
		}
	}
}
