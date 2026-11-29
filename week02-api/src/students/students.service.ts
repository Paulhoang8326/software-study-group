import { Injectable, NotFoundException } from '@nestjs/common'
import { Students } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'
import { CreateStudentDto } from './dto/create-student.dto'
import { UpdateStudentDto } from './dto/update-student.dto'

export interface StudentResponse {
	studentId: number
	studentCode: string
	fullName: string
	email: string
	major: string
	enrollmentYear: number
}

function toStudentResponse(student: Students): StudentResponse {
	return {
		studentId: student.student_id,
		studentCode: student.student_code,
		fullName: student.full_name,
		email: student.email,
		major: student.major,
		enrollmentYear: student.enrollment_year
	}
}

@Injectable()
export class StudentsService {
	constructor(private readonly prisma: PrismaService) {}

	async create(dto: CreateStudentDto): Promise<StudentResponse> {
		const student = await this.prisma.students.create({
			data: {
				student_code: dto.studentCode,
				full_name: dto.fullName,
				email: dto.email,
				major: dto.major,
				enrollment_year: dto.enrollmentYear
			}
		})

		return toStudentResponse(student)
	}

	async findAll(): Promise<StudentResponse[]> {
		const students = await this.prisma.students.findMany({
			orderBy: { student_id: 'asc' }
		})

		return students.map(toStudentResponse)
	}

	async findOne(id: number): Promise<StudentResponse> {
		const student = await this.prisma.students.findUnique({
			where: { student_id: id }
		})

		if (!student) {
			throw new NotFoundException('Student not found')
		}

		return toStudentResponse(student)
	}

	async update(id: number, dto: UpdateStudentDto): Promise<StudentResponse> {
		await this.findOne(id)

		const student = await this.prisma.students.update({
			where: { student_id: id },
			data: {
				student_code: dto.studentCode,
				full_name: dto.fullName,
				email: dto.email,
				major: dto.major,
				enrollment_year: dto.enrollmentYear
			}
		})

		return toStudentResponse(student)
	}

	async remove(id: number): Promise<void> {
		await this.findOne(id)

		await this.prisma.students.delete({
			where: { student_id: id }
		})
	}
}
