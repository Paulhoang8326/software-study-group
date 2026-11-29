import { NotFoundException } from '@nestjs/common'
import { Test, TestingModule } from '@nestjs/testing'
import { PrismaService } from '../prisma/prisma.service'
import { StudentsService } from './students.service'

describe('StudentsService', () => {
	let service: StudentsService

	const mockStudentRow = {
		student_id: 1,
		student_code: '24520001',
		full_name: 'Nguyen Van An',
		email: 'annv@gm.uit.edu.vn',
		major: 'Computer Science',
		enrollment_year: 2024
	}

	const mockPrisma = {
		students: {
			create: jest.fn(),
			findMany: jest.fn(),
			findUnique: jest.fn(),
			update: jest.fn(),
			delete: jest.fn()
		},
		enrollments: {
			findMany: jest.fn()
		}
	}

	beforeEach(async () => {
		jest.clearAllMocks()

		const module: TestingModule = await Test.createTestingModule({
			providers: [
				StudentsService,
				{ provide: PrismaService, useValue: mockPrisma }
			]
		}).compile()

		service = module.get<StudentsService>(StudentsService)
	})

	it('creates a student and maps fields to camelCase', async () => {
		mockPrisma.students.create.mockResolvedValue(mockStudentRow)

		const result = await service.create({
			studentCode: '24520001',
			fullName: 'Nguyen Van An',
			email: 'annv@gm.uit.edu.vn',
			major: 'Computer Science',
			enrollmentYear: 2024
		})

		expect(mockPrisma.students.create).toHaveBeenCalledWith({
			data: {
				student_code: '24520001',
				full_name: 'Nguyen Van An',
				email: 'annv@gm.uit.edu.vn',
				major: 'Computer Science',
				enrollment_year: 2024
			}
		})
		expect(result).toEqual({
			studentId: 1,
			studentCode: '24520001',
			fullName: 'Nguyen Van An',
			email: 'annv@gm.uit.edu.vn',
			major: 'Computer Science',
			enrollmentYear: 2024
		})
	})

	it('returns list of students in camelCase', async () => {
		mockPrisma.students.findMany.mockResolvedValue([mockStudentRow])

		const result = await service.findAll()

		expect(mockPrisma.students.findMany).toHaveBeenCalledWith({
			orderBy: { student_id: 'asc' }
		})
		expect(result).toEqual([
			{
				studentId: 1,
				studentCode: '24520001',
				fullName: 'Nguyen Van An',
				email: 'annv@gm.uit.edu.vn',
				major: 'Computer Science',
				enrollmentYear: 2024
			}
		])
	})

	it('returns student details when found', async () => {
		mockPrisma.students.findUnique.mockResolvedValue(mockStudentRow)

		const result = await service.findOne(1)

		expect(mockPrisma.students.findUnique).toHaveBeenCalledWith({
			where: { student_id: 1 }
		})
		expect(result.studentId).toBe(1)
	})

	it('throws NotFoundException when student does not exist', async () => {
		mockPrisma.students.findUnique.mockResolvedValue(null)

		await expect(service.findOne(99)).rejects.toThrow(NotFoundException)
	})

	it('updates a student when found', async () => {
		const updatedRow = { ...mockStudentRow, full_name: 'Nguyen Van Binh' }
		mockPrisma.students.findUnique.mockResolvedValue(mockStudentRow)
		mockPrisma.students.update.mockResolvedValue(updatedRow)

		const result = await service.update(1, { fullName: 'Nguyen Van Binh' })

		expect(mockPrisma.students.update).toHaveBeenCalledWith({
			where: { student_id: 1 },
			data: {
				student_code: undefined,
				full_name: 'Nguyen Van Binh',
				email: undefined,
				major: undefined,
				enrollment_year: undefined
			}
		})
		expect(result.fullName).toBe('Nguyen Van Binh')
	})

	it('throws NotFoundException when updating missing student', async () => {
		mockPrisma.students.findUnique.mockResolvedValue(null)

		await expect(service.update(99, { fullName: 'Ghost' })).rejects.toThrow(
			NotFoundException
		)
	})

	it('deletes a student when found', async () => {
		mockPrisma.students.findUnique.mockResolvedValue(mockStudentRow)
		mockPrisma.students.delete.mockResolvedValue(mockStudentRow)

		await expect(service.remove(1)).resolves.toBeUndefined()
		expect(mockPrisma.students.delete).toHaveBeenCalledWith({
			where: { student_id: 1 }
		})
	})

	it('throws NotFoundException when deleting missing student', async () => {
		mockPrisma.students.findUnique.mockResolvedValue(null)

		await expect(service.remove(99)).rejects.toThrow(NotFoundException)
	})

	it('returns enrolled courses for an existing student', async () => {
		mockPrisma.students.findUnique.mockResolvedValue(mockStudentRow)
		mockPrisma.enrollments.findMany.mockResolvedValue([
			{
				enrolled_at: new Date('2026-09-01T00:00:00.000Z'),
				Courses: {
					course_id: 1,
					course_code: 'CS101',
					course_name: 'Database Systems',
					credits: 4
				}
			}
		])

		const result = await service.findCourses(1)

		expect(result).toEqual([
			{
				courseId: 1,
				courseCode: 'CS101',
				courseName: 'Database Systems',
				credits: 4,
				enrolledAt: '2026-09-01'
			}
		])
	})

	it('returns empty array when existing student has no enrollments', async () => {
		mockPrisma.students.findUnique.mockResolvedValue(mockStudentRow)
		mockPrisma.enrollments.findMany.mockResolvedValue([])

		await expect(service.findCourses(6)).resolves.toEqual([])
	})

	it('throws NotFoundException when getting courses of non-existent student', async () => {
		mockPrisma.students.findUnique.mockResolvedValue(null)

		await expect(service.findCourses(99)).rejects.toThrow(NotFoundException)
	})
})
