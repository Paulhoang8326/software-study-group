import { getRequest } from '../db/pool.js';

export const CourseModel = {
  async findAllByRegisterCount() {
    const sqlQuery = `
      SELECT C.CourseName, COUNT(E.StudentID) AS SoSinhVienDangKy
      FROM Courses C
      LEFT JOIN Enrollments E ON C.CourseID = E.CourseID    
      GROUP BY C.CourseName
    `;
    const req = await getRequest();
    const result = await req.query(sqlQuery);
    return result.recordset;
  },
}