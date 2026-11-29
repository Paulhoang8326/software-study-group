import { ArgumentsHost, NotFoundException } from '@nestjs/common'
import { Prisma } from '@prisma/client'
import { ZodValidationException } from 'nestjs-zod'
import { z } from 'zod'
import { AllExceptionsFilter } from './all-exceptions.filter'

describe('AllExceptionsFilter', () => {
	let filter: AllExceptionsFilter
	let statusMock: jest.Mock
	let jsonMock: jest.Mock
	let host: ArgumentsHost

	beforeEach(() => {
		filter = new AllExceptionsFilter()
		jsonMock = jest.fn()
		statusMock = jest.fn().mockReturnValue({ json: jsonMock })
		host = {
			switchToHttp: () => ({
				getResponse: () => ({ status: statusMock }),
				getRequest: () => ({ method: 'GET', url: '/test' })
			})
		} as unknown as ArgumentsHost
	})

	it('normalizes HttpException with string message', () => {
		filter.catch(new NotFoundException('Student not found'), host)

		expect(statusMock).toHaveBeenCalledWith(404)
		expect(jsonMock).toHaveBeenCalledWith({ error: 'Student not found' })
	})

	it('formats ZodValidationException issues into { error }', () => {
		const schema = z
			.object({
				studentCode: z.string().min(1),
				enrollmentYear: z.number().int()
			})
			.strict()
		const parsed = schema.safeParse({
			studentCode: '',
			enrollmentYear: '2024'
		})
		if (parsed.success) {
			throw new Error('Expected validation to fail')
		}

		filter.catch(new ZodValidationException(parsed.error), host)

		expect(statusMock).toHaveBeenCalledWith(400)
		const calls = jsonMock.mock.calls as Array<[{ error: string }]>
		const payload = calls[0]?.[0]
		expect(payload?.error).toContain('studentCode:')
		expect(payload?.error).toContain('enrollmentYear:')
	})

	it('maps Prisma P2002 to 409 Conflict', () => {
		const err = new Prisma.PrismaClientKnownRequestError('Unique failed', {
			code: 'P2002',
			clientVersion: '6.19.3'
		})
		filter.catch(err, host)

		expect(statusMock).toHaveBeenCalledWith(409)
		expect(jsonMock).toHaveBeenCalledWith({
			error: 'Duplicate value violates unique constraint'
		})
	})

	it('maps Prisma P2003 to 400 Bad Request', () => {
		const err = new Prisma.PrismaClientKnownRequestError('FK failed', {
			code: 'P2003',
			clientVersion: '6.19.3'
		})
		filter.catch(err, host)

		expect(statusMock).toHaveBeenCalledWith(400)
		expect(jsonMock).toHaveBeenCalledWith({
			error: 'Invalid reference: related record does not exist'
		})
	})

	it('maps Prisma P2025 to 404 Not Found', () => {
		const err = new Prisma.PrismaClientKnownRequestError('Not found', {
			code: 'P2025',
			clientVersion: '6.19.3'
		})
		filter.catch(err, host)

		expect(statusMock).toHaveBeenCalledWith(404)
		expect(jsonMock).toHaveBeenCalledWith({ error: 'Record not found' })
	})

	it('maps unknown errors to 500 without leaking details', () => {
		filter.catch(new Error('mysql://secret@localhost/db'), host)

		expect(statusMock).toHaveBeenCalledWith(500)
		expect(jsonMock).toHaveBeenCalledWith({
			error: 'Internal server error'
		})
	})
})
