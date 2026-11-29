import { createZodDto } from 'nestjs-zod'
import { createStudentSchema } from './create-student.dto'

export const updateStudentSchema = createStudentSchema
	.partial()
	.strict()
	.refine(data => Object.keys(data).length > 0, {
		message: 'At least one field must be provided'
	})

export class UpdateStudentDto extends createZodDto(updateStudentSchema) {}
