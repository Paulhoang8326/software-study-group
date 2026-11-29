import {
	Body,
	Controller,
	Get,
	HttpCode,
	HttpStatus,
	Param,
	ParseIntPipe,
	Post
} from '@nestjs/common'
import { CreateStudentDto } from './dto/create-student.dto'
import { StudentResponse, StudentsService } from './students.service'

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
}
