import {
	Body,
	Controller,
	Delete,
	Get,
	HttpCode,
	HttpStatus,
	Param,
	ParseIntPipe,
	Post,
	Put
} from '@nestjs/common'
import { CreateStudentDto } from './dto/create-student.dto'
import { UpdateStudentDto } from './dto/update-student.dto'
import {
	StudentCourseResponse,
	StudentResponse,
	StudentsService
} from './students.service'

@Controller('students')
export class StudentsController {
	constructor(private readonly studentsService: StudentsService) {}

	@Post()
	@HttpCode(HttpStatus.CREATED)
	create(@Body() dto: CreateStudentDto): Promise<StudentResponse> {
		return this.studentsService.create(dto)
	}

	@Get()
	findAll(): Promise<StudentResponse[]> {
		return this.studentsService.findAll()
	}

	@Get(':id')
	findOne(@Param('id', ParseIntPipe) id: number): Promise<StudentResponse> {
		return this.studentsService.findOne(id)
	}

	@Get(':id/courses')
	findCourses(
		@Param('id', ParseIntPipe) id: number
	): Promise<StudentCourseResponse[]> {
		return this.studentsService.findCourses(id)
	}

	@Put(':id')
	update(
		@Param('id', ParseIntPipe) id: number,
		@Body() dto: UpdateStudentDto
	): Promise<StudentResponse> {
		return this.studentsService.update(id, dto)
	}

	@Delete(':id')
	@HttpCode(HttpStatus.NO_CONTENT)
	remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
		return this.studentsService.remove(id)
	}
}
