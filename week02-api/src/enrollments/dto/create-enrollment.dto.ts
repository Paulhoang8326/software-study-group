import { createZodDto } from 'nestjs-zod'
import { z } from 'zod'

export const createEnrollmentSchema = z
	.object({
		studentId: z.number().int().positive(),
		courseId: z.number().int().positive()
	})
	.strict()

export class CreateEnrollmentDto extends createZodDto(createEnrollmentSchema) {}
