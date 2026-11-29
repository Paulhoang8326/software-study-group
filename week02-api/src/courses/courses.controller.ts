import { Controller, Get } from '@nestjs/common'
import { CourseResponse, CoursesService } from './courses.service'

@Controller('courses')
export class CoursesController {
	constructor(private readonly coursesService: CoursesService) {}

	@Get()
	findAll(): Promise<CourseResponse[]> {
		return this.coursesService.findAll()
	}
}
