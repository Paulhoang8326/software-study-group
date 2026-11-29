import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common'
import { CreateEnrollmentDto } from './dto/create-enrollment.dto'
import { EnrollmentResponse, EnrollmentsService } from './enrollments.service'

@Controller('enrollments')
export class EnrollmentsController {
	constructor(private readonly enrollmentsService: EnrollmentsService) {}

	@Post()
	@HttpCode(HttpStatus.CREATED)
	create(@Body() dto: CreateEnrollmentDto): Promise<EnrollmentResponse> {
		return this.enrollmentsService.create(dto)
	}
}
