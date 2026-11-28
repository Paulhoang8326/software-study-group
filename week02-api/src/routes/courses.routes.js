import { Router } from 'express';
import * as CourseController from '../controllers/courses.controller.js';

const router = Router();

router.get('/', CourseController.getAllCoursesByRegisterCount);

export default router;