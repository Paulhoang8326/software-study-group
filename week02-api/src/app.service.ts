import { Injectable } from '@nestjs/common'
import { PrismaService } from './prisma/prisma.service'

@Injectable()
export class AppService {
	constructor(private readonly prisma: PrismaService) {}

	getHello(): string {
		return 'Student Course Management API is running'
	}

	/**
	 * Verifies database connectivity via Prisma without exposing credentials.
	 */
	async getHealth(): Promise<{ status: string; database: string }> {
		await this.prisma.$queryRaw`SELECT 1`
		return { status: 'ok', database: 'connected' }
	}
}
