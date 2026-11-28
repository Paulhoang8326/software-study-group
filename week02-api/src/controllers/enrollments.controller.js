import { EnrollmentModel } from '../models/enrollments.model.js';

export const createEnrollment = async (req, res, next) => {
    try {
        const existingEnrollment = await EnrollmentModel.findByStudentAndCourse(req.body.StudentID, req.body.CourseID);
        if (existingEnrollment) {
            return res.status(409).json({ message: 'Student is already enrolled in this course.' });
        }
        const enrollment = await EnrollmentModel.create(req.body);
        res.status(201).json(enrollment);
    } catch (error) {
        next(error);
    }
};