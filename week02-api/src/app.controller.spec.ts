import { Test, TestingModule } from '@nestjs/testing'
import { AppController } from './app.controller'
import { AppService } from './app.service'
import { PrismaService } from './prisma/prisma.service'

describe('AppController', () => {
	let appController: AppController

	const mockPrismaService = {
		$queryRaw: jest.fn().mockResolvedValue([{ 1: 1 }])
	}

	beforeEach(async () => {
		const app: TestingModule = await Test.createTestingModule({
			controllers: [AppController],
			providers: [
				AppService,
				{ provide: PrismaService, useValue: mockPrismaService }
			]
		}).compile()

		appController = app.get<AppController>(AppController)
	})

	describe('root', () => {
		it('should return API running message', () => {
			expect(appController.getHello()).toBe(
				'Student Course Management API is running'
			)
		})
	})

	describe('health', () => {
		it('should return database connected status', async () => {
			await expect(appController.getHealth()).resolves.toEqual({
				status: 'ok',
				database: 'connected'
			})
		})
	})
})
