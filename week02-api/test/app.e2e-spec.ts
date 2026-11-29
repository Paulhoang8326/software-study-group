import { INestApplication } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import { ZodValidationPipe } from 'nestjs-zod'
import request from 'supertest'
import { App } from 'supertest/types'
import { AppModule } from '../src/app.module'
import { AllExceptionsFilter } from '../src/common/filters/all-exceptions.filter'

describe('AppController (e2e)', () => {
	let app: INestApplication<App>

	beforeAll(async () => {
		const moduleFixture: TestingModule = await Test.createTestingModule({
			imports: [AppModule]
		}).compile()

		app = moduleFixture.createNestApplication()
		app.useGlobalPipes(new ZodValidationPipe())
		app.useGlobalFilters(new AllExceptionsFilter())
		await app.init()
	})

	afterAll(async () => {
		await app.close()
	})

	it('GET / returns API running message', () => {
		return request(app.getHttpServer())
			.get('/')
			.expect(200)
			.expect('Student Course Management API is running')
	})

	it('GET /health returns connected status', () => {
		return request(app.getHttpServer())
			.get('/health')
			.expect(200)
			.expect({ status: 'ok', database: 'connected' })
	})

	it('GET /students/abc returns 400 normalized error', () => {
		return request(app.getHttpServer())
			.get('/students/abc')
			.expect(400)
			.expect({ error: 'Validation failed (numeric string is expected)' })
	})

	it('GET /students/999999 returns 404 normalized error', () => {
		return request(app.getHttpServer())
			.get('/students/999999')
			.expect(404)
			.expect({ error: 'Student not found' })
	})

	it('POST /enrollments with invalid body returns 400 { error }', async () => {
		const res = await request(app.getHttpServer())
			.post('/enrollments')
			.send({ studentId: '1' })
			.expect(400)

		const body = res.body as { error: unknown }
		expect(typeof body.error).toBe('string')
	})
})
