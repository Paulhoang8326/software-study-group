export interface EnvConfig {
	PORT: number
	NODE_ENV: string
	DATABASE_URL: string
}

// check xem các biến môi trường ban đầu có đúng ko

export function validateEnv(config: Record<string, unknown>): EnvConfig {
	const rawPort = config.PORT ?? '3000'
	const port = Number(rawPort)
	if (!Number.isInteger(port) || port < 1 || port > 65535) {
		throw new Error(
			'Invalid PORT environment variable (expected integer 1-65535)'
		)
	}

	const databaseUrl = config.DATABASE_URL
	if (
		typeof databaseUrl !== 'string' ||
		!databaseUrl.startsWith('mysql://')
	) {
		throw new Error(
			'Missing or invalid DATABASE_URL environment variable (expected mysql://...)'
		)
	}

	const nodeEnv =
		typeof config.NODE_ENV === 'string' && config.NODE_ENV.length > 0
			? config.NODE_ENV
			: 'development'

	return {
		PORT: port,
		NODE_ENV: nodeEnv,
		DATABASE_URL: databaseUrl
	}
}
