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
			findUnique: jest.fn()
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
})
