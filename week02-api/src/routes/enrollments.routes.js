import { Router } from 'express';
import * as EnrollmentController from '../controllers/enrollments.controller.js';

const router = Router();

router.post('/', EnrollmentController.createEnrollment);

export default router;