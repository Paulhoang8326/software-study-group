import { StudentModel } from '../models/students.model.js';

export const getAllStudents = async (req, res, next) => {
  try {
    const students = await StudentModel.findAll();
    res.status(200).json(students);
  } catch (error) {
    next(error);
  }
};

export const getStudentById = async (req, res, next) => {
  try {
    const student = await StudentModel.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ status: 'error', message: 'Student not found' });
    }
    res.status(200).json(student);
  } catch (error) {
    next(error);
  }
};

export const getCoursesByStudentId = async (req, res, next) => {
  try {
    const student = await StudentModel.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ status: 'error', message: 'Student not found' });
    }
    const courses = await StudentModel.findCoursesByStudentId(req.params.id);
    res.status(200).json(courses);
  } catch (error) {
    next(error);
  }
}

export const createStudent = async (req, res, next) => {
  try {
    const student = await StudentModel.create(req.body);
    res.status(201).json(student);
  } catch (error) {
    next(error);
  }
};

export const updateStudent = async (req, res, next) => {
  try {
    const updated = await StudentModel.update(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ status: 'error', message: 'Student not found' });
    }
    res.status(200).json({ message: 'Student updated successfully', data: updated });
  } catch (error) {
    next(error);
  }
};

export const deleteStudent = async (req, res, next) => {
  try {
    const deleted = await StudentModel.delete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ status: 'error', message: 'Student not found' });
    }
    res.status(204).json({ message: 'Student deleted successfully' });
  } catch (error) {
    next(error);
  }
};
