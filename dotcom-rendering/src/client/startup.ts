import { log } from '@guardian/libs';
import type { ScheduleOptions } from '../lib/scheduler';
import { schedule } from '../lib/scheduler';

export const startup = async (
	name: string,
	task: () => Promise<unknown>,
	options: ScheduleOptions,
): Promise<void> => {
	log('dotcom', `🎬 booting ${name}`);
	await schedule(name, task, options);
	log('dotcom', `🥾 booted ${name}`);
};
