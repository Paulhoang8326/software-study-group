import { Router } from 'express';
import * as StudentController from '../controllers/students.controller.js';

const router = Router();

router.get('/', StudentController.getAllStudents);
router.get('/:id', StudentController.getStudentById);
router.get('/:id/courses', StudentController.getCoursesByStudentId);
router.post('/', StudentController.createStudent);
router.put('/:id', StudentController.updateStudent);
router.delete('/:id', StudentController.deleteStudent);

export default router;
