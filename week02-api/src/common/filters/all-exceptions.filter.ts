import {
	ArgumentsHost,
	Catch,
	ExceptionFilter,
	HttpException,
	HttpStatus,
	Logger
} from '@nestjs/common'
import { Prisma } from '@prisma/client'
import { Request, Response } from 'express'
import { ZodValidationException } from 'nestjs-zod'
import { ZodError } from 'zod'

/**
 * Normalizes HTTP, Zod validation, Prisma, and unexpected errors into `{ "error": "..." }`.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
	private readonly logger = new Logger(AllExceptionsFilter.name)

	catch(exception: unknown, host: ArgumentsHost): void {
		const ctx = host.switchToHttp()
		const response = ctx.getResponse<Response>()
		const request = ctx.getRequest<Request>()

		const { status, error } = this.resolveError(exception)

		if (status >= 500) {
			const stack =
				exception instanceof Error ? exception.stack : undefined
			this.logger.error(
				`${request.method} ${request.url} -> ${status}: ${error}`,
				stack
			)
		}

		response.status(status).json({ error })
	}

	private resolveError(exception: unknown): {
		status: number
		error: string
	} {
		if (exception instanceof ZodValidationException) {
			return {
				status: HttpStatus.BAD_REQUEST,
				error: this.formatZodError(exception.getZodError())
			}
		}

		if (exception instanceof HttpException) {
			return {
				status: exception.getStatus(),
				error: this.extractHttpMessage(exception)
			}
		}

		if (exception instanceof Prisma.PrismaClientKnownRequestError) {
			switch (exception.code) {
				case 'P2002':
					return {
						status: HttpStatus.CONFLICT,
						error: 'Duplicate value violates unique constraint'
					}
				case 'P2003':
					return {
						status: HttpStatus.BAD_REQUEST,
						error: 'Invalid reference: related record does not exist'
					}
				case 'P2025':
					return {
						status: HttpStatus.NOT_FOUND,
						error: 'Record not found'
					}
				default:
					return {
						status: HttpStatus.INTERNAL_SERVER_ERROR,
						error: 'Database request failed'
					}
			}
		}

		if (exception instanceof Prisma.PrismaClientValidationError) {
			return {
				status: HttpStatus.BAD_REQUEST,
				error: 'Invalid database query parameters'
			}
		}

		return {
			status: HttpStatus.INTERNAL_SERVER_ERROR,
			error: 'Internal server error'
		}
	}

	private formatZodError(zodError: unknown): string {
		if (zodError instanceof ZodError && zodError.issues.length > 0) {
			return zodError.issues
				.map(issue => {
					const path = issue.path.join('.')
					return path ? `${path}: ${issue.message}` : issue.message
				})
				.join('; ')
		}

		return 'Validation failed'
	}

	private extractHttpMessage(exception: HttpException): string {
		const body = exception.getResponse()
		if (typeof body === 'string') {
			return body
		}

		if (typeof body === 'object' && body !== null) {
			const { message, error } = body as {
				message?: unknown
				error?: unknown
			}
			if (Array.isArray(message)) {
				const list = message.filter(
					(m): m is string => typeof m === 'string' && m.length > 0
				)
				if (list.length > 0) {
					return list.join('; ')
				}
			}
			if (typeof message === 'string' && message.length > 0) {
				return message
			}
			if (typeof error === 'string' && error.length > 0) {
				return error
			}
		}

		return exception.message || 'Request failed'
	}
}
