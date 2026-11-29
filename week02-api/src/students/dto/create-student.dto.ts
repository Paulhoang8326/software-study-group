import { createZodDto } from 'nestjs-zod'
import { z } from 'zod'

export const createStudentSchema = z
	.object({
		studentCode: z.string().trim().min(1).max(20),
		fullName: z.string().trim().min(1).max(100),
		email: z.string().trim().email().max(120),
		major: z.string().trim().min(1).max(100),
		enrollmentYear: z.number().int().min(2000).max(2100)
	})
	.strict()

export class CreateStudentDto extends createZodDto(createStudentSchema) {}
