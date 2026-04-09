import type { Configuration, LoggingEvent } from 'log4js';
import log4js from 'log4js';
import { type DCRLoggingStore, loggingStore } from './logging-store';

const { addLayout, configure, getLogger, shutdown } = log4js; // TODO: why

type LogFields = Partial<DCRLoggingStore> &
	Record<string | number | symbol, unknown>;

const logFields = (logEvent: LoggingEvent): LogFields => {
	const { request, requestId } = loggingStore.getStore() ?? {
		request: { pageId: 'outside-request-context' },
	};

	const coreFields = {
		stack: process.env.GU_STACK ?? 'frontend',
		app: process.env.GU_APP ?? 'rendering',
		stage:
			typeof process.env.GU_STAGE === 'string'
				? process.env.GU_STAGE.toUpperCase()
				: 'DEV',
		'@timestamp': logEvent.startTime,
		level: logEvent.level.levelStr,
		request,
		requestId,
	};
	// log4js uses any[] to type data but we want to coerce it here
	// because we now depend on the type to log the result properly
	const [arg1, arg2] = logEvent.data;

	const message = typeof arg1 === 'string' ? arg1 : 'DCR Render Event';
	const data = typeof arg2 === 'object' ? arg2 : {};

	return {
		message,
		...coreFields,
		...data,
	};
};

addLayout('json', () => {
	return (logEvent) => {
		return JSON.stringify(logFields(logEvent));
	};
});

const disableLog4js: Configuration = {
	appenders: {
		console: { type: 'console' },
	},
	categories: {
		default: { appenders: ['console'], level: 'off' },
		off: { appenders: ['console'], level: 'off' },
	},
};

function configureLog4jsECS() {
	configure({
		appenders: {
			out: {
				type: 'stdout',
				layout: { type: 'json', separator: ',' },
			},
		},
		categories: {
			default: { appenders: ['out'], level: 'info' },
			production: { appenders: ['out'], level: 'info' },
			code: { appenders: ['out'], level: 'debug' },
			development: { appenders: ['out'], level: 'debug' },
		},
		// log4js cluster mode handling does not work as it prevents
		// logs from processes other than the main process from
		// writing to the log.
		disableClustering: true,
	});
}

// We do this to ensure no memory leaks during development as hot reloading
// doesn't clear up old listeners.
if (process.env.NODE_ENV === 'development') {
	shutdown((e) => {
		if (e) {
			// eslint-disable-next-line no-console  -- Seems okay to log this
			console.log(e);
		}
	});
}

if (process.env.DISABLE_LOGGING_AND_METRICS === 'true') {
	configure(disableLog4js);
} else {
	// See https://docs.aws.amazon.com/AmazonECS/latest/developerguide/ecs-environment-variables.html
	configureLog4jsECS();
}

const getLoggerCategory = (): string => {
	if (process.env.DISABLE_LOGGING_AND_METRICS === 'true') {
		return 'off';
	}
	if (process.env.NODE_ENV === 'development') {
		return 'development';
	}
	if (process.env.NODE_ENV === 'production') {
		return process.env.GU_STAGE === 'CODE' ? 'code' : 'production';
	}
	return 'default';
};

export const logger = getLogger(getLoggerCategory());
