import { getRequest } from '../db/pool.js';
import sql from 'mssql';

export const EnrollmentModel = {
    async create(data) {
        const req = await getRequest();
        const result = await req
            .input('StudentID', sql.VarChar(10), data.StudentID)
            .input('CourseID', sql.VarChar(10), data.CourseID)
            .input('Semester', sql.VarChar(10), data.Semester || null)
            .query(`
                INSERT INTO Enrollments (StudentID, CourseID, Semester)
                OUTPUT INSERTED.*
                VALUES (@StudentID, @CourseID, @Semester);
            `);
        return result.recordset[0];
    },

    async findByStudentAndCourse(studentId, courseId) {
        const req = await getRequest();
        const result = await req
            .input('StudentID', sql.VarChar(10), studentId)
            .input('CourseID', sql.VarChar(10), courseId)
            .query(`
                SELECT * FROM Enrollments
                WHERE StudentID = @StudentID AND CourseID = @CourseID
            `);
        return result.recordset[0];
    }
}