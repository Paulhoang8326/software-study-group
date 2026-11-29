import { ConflictException, NotFoundException } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import { PrismaService } from '../prisma/prisma.service'
import { EnrollmentsService } from './enrollments.service'

describe('EnrollmentsService', () => {
	let service: EnrollmentsService

	const mockPrisma = {
		students: { findUnique: jest.fn() },
		courses: { findUnique: jest.fn() },
		enrollments: {
			findUnique: jest.fn(),
			create: jest.fn()
		}
	}

	beforeEach(async () => {
		jest.clearAllMocks()

		const module: TestingModule = await Test.createTestingModule({
			providers: [
				EnrollmentsService,
				{ provide: PrismaService, useValue: mockPrisma }
			]
		}).compile()

		service = module.get<EnrollmentsService>(EnrollmentsService)
	})

	it('creates an enrollment when student and course exist and not yet enrolled', async () => {
		mockPrisma.students.findUnique.mockResolvedValue({ student_id: 1 })
		mockPrisma.courses.findUnique.mockResolvedValue({ course_id: 4 })
		mockPrisma.enrollments.findUnique.mockResolvedValue(null)
		mockPrisma.enrollments.create.mockResolvedValue({
			enrollment_id: 10,
			student_id: 1,
			course_id: 4,
			enrolled_at: new Date('2026-11-29T00:00:00.000Z')
		})

		const result = await service.create({ studentId: 1, courseId: 4 })

		expect(result).toEqual({
			enrollmentId: 10,
			studentId: 1,
			courseId: 4,
			enrolledAt: '2026-11-29'
		})
	})

	it('throws NotFoundException when student does not exist', async () => {
		mockPrisma.students.findUnique.mockResolvedValue(null)
		mockPrisma.courses.findUnique.mockResolvedValue({ course_id: 1 })

		await expect(
			service.create({ studentId: 99, courseId: 1 })
		).rejects.toThrow(new NotFoundException('Student not found'))
	})

	it('throws NotFoundException when course does not exist', async () => {
		mockPrisma.students.findUnique.mockResolvedValue({ student_id: 1 })
		mockPrisma.courses.findUnique.mockResolvedValue(null)

		await expect(
			service.create({ studentId: 1, courseId: 99 })
		).rejects.toThrow(new NotFoundException('Course not found'))
	})

	it('throws ConflictException when student is already enrolled in course', async () => {
		mockPrisma.students.findUnique.mockResolvedValue({ student_id: 1 })
		mockPrisma.courses.findUnique.mockResolvedValue({ course_id: 1 })
		mockPrisma.enrollments.findUnique.mockResolvedValue({
			enrollment_id: 1,
			student_id: 1,
			course_id: 1
		})

		await expect(
			service.create({ studentId: 1, courseId: 1 })
		).rejects.toThrow(
			new ConflictException('Student already enrolled in this course')
		)
	})
})
