import { CourseModel } from '../models/courses.model.js';

export const getAllCoursesByRegisterCount = async (req, res, next) => {
  try {
    const courses = await CourseModel.findAllByRegisterCount();
    res.status(200).json(courses);
  } catch (error) {
    next(error);
  }
};
