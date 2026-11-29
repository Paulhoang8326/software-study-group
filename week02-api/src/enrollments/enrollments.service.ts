import {
	ConflictException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CreateEnrollmentDto } from './dto/create-enrollment.dto'

export interface EnrollmentResponse {
	enrollmentId: number
	studentId: number
	courseId: number
	enrolledAt: string
}

@Injectable()
export class EnrollmentsService {
	constructor(private readonly prisma: PrismaService) {}

	async create(dto: CreateEnrollmentDto): Promise<EnrollmentResponse> {
		const [student, course] = await Promise.all([
			this.prisma.students.findUnique({
				where: { student_id: dto.studentId }
			}),
			this.prisma.courses.findUnique({
				where: { course_id: dto.courseId }
			})
		])

		if (!student) {
			throw new NotFoundException('Student not found')
		}

		if (!course) {
			throw new NotFoundException('Course not found')
		}

		const existing = await this.prisma.enrollments.findUnique({
			where: {
				student_id_course_id: {
					student_id: dto.studentId,
					course_id: dto.courseId
				}
			}
		})

		if (existing) {
			throw new ConflictException(
				'Student already enrolled in this course'
			)
		}

		const enrollment = await this.prisma.enrollments.create({
			data: {
				student_id: dto.studentId,
				course_id: dto.courseId
			}
		})

		return {
			enrollmentId: enrollment.enrollment_id,
			studentId: enrollment.student_id,
			courseId: enrollment.course_id,
			enrolledAt: enrollment.enrolled_at.toISOString().slice(0, 10)
		}
	}
}
