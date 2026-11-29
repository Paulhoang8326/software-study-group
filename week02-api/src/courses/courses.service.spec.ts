import { Test, TestingModule } from '@nestjs/testing'
import { PrismaService } from '../prisma/prisma.service'
import { CoursesService } from './courses.service'

describe('CoursesService', () => {
	let service: CoursesService

	const mockPrisma = {
		courses: {
			findMany: jest.fn()
		}
	}

	beforeEach(async () => {
		jest.clearAllMocks()

		const module: TestingModule = await Test.createTestingModule({
			providers: [
				CoursesService,
				{ provide: PrismaService, useValue: mockPrisma }
			]
		}).compile()

		service = module.get<CoursesService>(CoursesService)
	})

	it('returns all courses with enrolledCount including zero-enrollment courses', async () => {
		mockPrisma.courses.findMany.mockResolvedValue([
			{
				course_id: 1,
				course_code: 'CS101',
				course_name: 'Database Systems',
				credits: 4,
				instructor_id: 1,
				_count: { Enrollments: 4 }
			},
			{
				course_id: 4,
				course_code: 'SE301',
				course_name: 'Software Engineering',
				credits: 3,
				instructor_id: 3,
				_count: { Enrollments: 0 }
			}
		])

		const result = await service.findAll()

		expect(mockPrisma.courses.findMany).toHaveBeenCalledWith({
			orderBy: { course_id: 'asc' },
			include: {
				_count: {
					select: { Enrollments: true }
				}
			}
		})
		expect(result).toEqual([
			{
				courseId: 1,
				courseCode: 'CS101',
				courseName: 'Database Systems',
				credits: 4,
				instructorId: 1,
				enrolledCount: 4
			},
			{
				courseId: 4,
				courseCode: 'SE301',
				courseName: 'Software Engineering',
				credits: 3,
				instructorId: 3,
				enrolledCount: 0
			}
		])
	})
})
