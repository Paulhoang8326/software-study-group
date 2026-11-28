import sql from 'mssql';
import { getPool, getRequest } from '../db/pool.js';

export const StudentModel = {
  async findAll() {
    const req = await getRequest();
    const result = await req.query('SELECT * FROM Students');
    return result.recordset;
  },

  async findById(studentId) {
    const req = await getRequest();
    const result = await req
      .input('StudentID', sql.VarChar(10), studentId)
      .query('SELECT * FROM Students WHERE StudentID = @StudentID');
    return result.recordset[0] || null;
  },

  async findCoursesByStudentId(studentId) {
    const req = await getRequest();
    const sqlQuery = `
      SELECT C.CourseID, C.CourseName
      FROM Students S
      JOIN Enrollments E ON S.StudentID = E.StudentID
      JOIN Courses C ON E.CourseID = C.CourseID
      WHERE S.StudentID = @StudentID;
    `;

    const result = await req
      .input('StudentID', sql.VarChar(10), studentId)
      .query(sqlQuery);
    return result.recordset;
  },

  // async create(data) {
  //   const req = await getRequest();
  //   const result = await req
  //     .input('StudentName', sql.NVarChar(100), data.StudentName)
  //     .input('Birthday', sql.SmallDateTime, data.Birthday)
  //     .input('Class', sql.VarChar(10), data.Class)
  //     .input('Gender', sql.NVarChar(5), data.Gender)
  //     .query(`
  //       DECLARE @NewID VARCHAR(10) = CONCAT(
  //         '2552',
  //         RIGHT('0000' + CAST(NEXT VALUE FOR dbo.Seq_StudentID AS VARCHAR(4)), 4)
  //       );

  //       INSERT INTO Students (StudentID, StudentName, Birthday, Class, Gender)
  //       OUTPUT INSERTED.*
  //       VALUES (@NewID, @StudentName, @Birthday, @Class, @Gender);
  //     `);

  //   return result.recordset[0];
  // },

  async create(data) {
    const pool = await getPool();
    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    try {
      const maxResult = await new sql.Request(transaction).query(`
        SELECT MAX(TRY_CAST(SUBSTRING(StudentID, 3, LEN(StudentID)) AS INT)) AS maxNumber
        FROM Students WITH (UPDLOCK, HOLDLOCK)
        WHERE StudentID LIKE 'SV[0-9]%'
      `);

      const maxNumber = maxResult.recordset[0]?.maxNumber ?? 0;
      const nextNumber = maxNumber + 1;
      const newStudentId = `SV${String(nextNumber).padStart(2, '0')}`;

      const insertResult = await new sql.Request(transaction)
        .input('StudentID', sql.VarChar(10), newStudentId)
        .input('StudentName', sql.NVarChar(100), data.StudentName)
        .input('Birthday', sql.SmallDateTime, data.Birthday)
        .input('Class', sql.VarChar(10), data.Class)
        .input('Gender', sql.NVarChar(5), data.Gender)
        .query(`
          INSERT INTO Students (StudentID, StudentName, Birthday, Class, Gender)
          OUTPUT INSERTED.*
          VALUES (@StudentID, @StudentName, @Birthday, @Class, @Gender)
        `);

      await transaction.commit();
      return insertResult.recordset[0];
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  },

  async update(studentId, data) {
    const req = await getRequest();
    const result = await req
      .input('StudentID', sql.VarChar(10), studentId)
      .input('StudentName', sql.NVarChar(100), data.StudentName)
      .input('Birthday', sql.SmallDateTime, data.Birthday)
      .input('Class', sql.VarChar(10), data.Class)
      .input('Gender', sql.NVarChar(5), data.Gender)
      .query(`
        UPDATE Students
        SET StudentName = @StudentName, Birthday = @Birthday, Class = @Class, Gender = @Gender
        OUTPUT INSERTED.*
        WHERE StudentID = @StudentID
      `);
    return result.recordset[0] || null;
  },

  async delete(studentId) {
    const req = await getRequest();
    const result = await req
      .input('StudentID', sql.VarChar(10), studentId)
      .query('DELETE FROM Students WHERE StudentID = @StudentID');
    return result.rowsAffected[0] > 0;
  },
};
