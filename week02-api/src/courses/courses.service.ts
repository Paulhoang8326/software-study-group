import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

export interface CourseResponse {
	courseId: number
	courseCode: string
	courseName: string
	credits: number
	instructorId: number
	enrolledCount: number
}

@Injectable()
export class CoursesService {
	constructor(private readonly prisma: PrismaService) {}

	async findAll(): Promise<CourseResponse[]> {
		const courses = await this.prisma.courses.findMany({
			orderBy: { course_id: 'asc' },
			include: {
				_count: {
					select: { Enrollments: true }
				}
			}
		})

		return courses.map(course => ({
			courseId: course.course_id,
			courseCode: course.course_code,
			courseName: course.course_name,
			credits: course.credits,
			instructorId: course.instructor_id,
			enrolledCount: course._count.Enrollments
		}))
	}
}
